import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromCookies } from '@/lib/auth';
import { generateCertificateCode, checkCertificateEligibility } from '@/lib/courseProgress';

export async function GET(req: Request) {
  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const courseSlug = searchParams.get('courseSlug');

  if (!courseSlug) {
    // Return all certificates for this user
    const certs = await prisma.issuedCertificate.findMany({
      where: { userId: session.userId },
      orderBy: { issuedAt: 'desc' },
    });
    return NextResponse.json({ certificates: certs });
  }

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
  });

  if (!course) {
    return NextResponse.json({ message: 'Course not found' }, { status: 404 });
  }

  const certificate = await prisma.issuedCertificate.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  return NextResponse.json({
    certificate,
    templateUrl: course.certificateTemplateUrl || '/uploads/certificate-template.png',
    config: course.certificateConfig ? (typeof course.certificateConfig === 'string' ? JSON.parse(course.certificateConfig) : course.certificateConfig) : null,
  });
}

export async function POST(req: Request) {
  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized: Login required to claim certificate' }, { status: 401 });
  }

  const body = await req.json();
  const { courseSlug } = body;

  if (!courseSlug) {
    return NextResponse.json({ message: 'Course slug is required' }, { status: 400 });
  }

  // 1. Authoritative Server-Side Eligibility Validation
  const eligibility = await checkCertificateEligibility(session.userId, courseSlug);
  if (!eligibility.eligible) {
    return NextResponse.json(
      { message: eligibility.reason || 'Forbidden: You are not eligible for this certificate.' },
      { status: eligibility.status || 403 }
    );
  }

  const { course, user, enrollment, completionDate } = eligibility;

  // 2. Check if certificate already issued (idempotent, return existing)
  const existingCert = await prisma.issuedCertificate.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  if (existingCert) {
    return NextResponse.json({
      success: true,
      message: 'Certificate already issued',
      certificate: existingCert,
    });
  }

  // 3. Concurrency-safe atomic creation
  const defaultTemplateUrl = course.certificateTemplateUrl || '/uploads/certificate-template.png';
  const configSnapshot = typeof course.certificateConfig === 'string'
    ? (course.certificateConfig || '{}')
    : JSON.stringify(course.certificateConfig || {});

  const studentName = (user?.name && user.name.trim().length > 0)
    ? user.name.trim()
    : (session.name && session.name.trim().length > 0)
    ? session.name.trim()
    : (user?.email ? user.email.split('@')[0] : 'FAIRO Scholar');

  let newCertificate;
  let attempts = 0;
  while (!newCertificate && attempts < 3) {
    attempts++;
    try {
      const certificateCode = generateCertificateCode();
      newCertificate = await prisma.issuedCertificate.create({
        data: {
          certificateCode,
          userId: session.userId,
          courseId: course.id,
          studentName, // Immutable snapshot from profile
          courseTitle: course.title, // Immutable snapshot
          completionDate: completionDate || enrollment?.completedAt || new Date(), // Authoritative timestamp
          templateUrl: defaultTemplateUrl,
          configSnapshot,
        },
      });
    } catch (err: any) {
      // Check for unique constraint violation (P2002)
      if (err.code === 'P2002') {
        // If userId_courseId already created by concurrent request, fetch and return it
        const concurrentCert = await prisma.issuedCertificate.findUnique({
          where: {
            userId_courseId: {
              userId: session.userId,
              courseId: course.id,
            },
          },
        });
        if (concurrentCert) {
          return NextResponse.json({
            success: true,
            message: 'Certificate already issued',
            certificate: concurrentCert,
          });
        }
        // Otherwise collision was on certificateCode (rare), loop to retry with fresh code
      } else {
        throw err;
      }
    }
  }

  return NextResponse.json({
    success: true,
    certificate: newCertificate,
  });
}

