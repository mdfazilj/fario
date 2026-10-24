import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromCookies } from '@/lib/auth';
import { generateCertificateCode } from '@/lib/courseProgress';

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
    templateUrl: course.certificateTemplateUrl || '/uploads/certificate-template.jpg',
    config: course.certificateConfig ? JSON.parse(course.certificateConfig) : null,
  });
}

export async function POST(req: Request) {
  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ message: 'Unauthorized: Login required to claim certificate' }, { status: 401 });
  }

  const body = await req.json();
  const { courseSlug } = body;

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      phases: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!course) {
    return NextResponse.json({ message: 'Course not found' }, { status: 404 });
  }

  // Check enrollment to verify course completion
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  const finalAttempt = enrollment?.finalQuizAttempt ? JSON.parse(enrollment.finalQuizAttempt) : null;
  const isEligible = enrollment?.status === 'completed' || (finalAttempt && finalAttempt.passed);

  if (!isEligible) {
    return NextResponse.json(
      { message: 'Forbidden: You must complete all phases and pass the final assessment before certificate issuance.' },
      { status: 403 }
    );
  }

  // Check if certificate already issued (prevent duplicates)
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

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true },
  });

  const completionTimestamp = enrollment?.completedAt || new Date();
  const certificateCode = generateCertificateCode();

  const newCertificate = await prisma.issuedCertificate.create({
    data: {
      certificateCode,
      userId: session.userId,
      courseId: course.id,
      studentName: user?.name || session.name, // Authoritative snapshot
      courseTitle: course.title,
      completionDate: completionTimestamp,
      templateUrl: course.certificateTemplateUrl || '/uploads/certificate-template.jpg',
      configSnapshot: course.certificateConfig || '{}',
    },
  });

  return NextResponse.json({
    success: true,
    certificate: newCertificate,
  });
}
