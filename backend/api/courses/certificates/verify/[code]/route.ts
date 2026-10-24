import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params;
    if (!code) {
      return NextResponse.json({ message: 'Certificate code is required' }, { status: 400 });
    }

    const certificate = await prisma.issuedCertificate.findUnique({
      where: { certificateCode: code.toUpperCase() },
      include: {
        course: {
          select: {
            title: true,
            slug: true,
            category: true,
            duration: true,
          },
        },
      },
    });

    if (!certificate) {
      return NextResponse.json(
        { valid: false, message: 'Invalid or unrecognized certificate identifier.' },
        { status: 404 }
      );
    }

    // Increment verification count
    await prisma.issuedCertificate.update({
      where: { id: certificate.id },
      data: { verifiedCount: { increment: 1 } },
    });

    return NextResponse.json({
      valid: true,
      certificateCode: certificate.certificateCode,
      studentName: certificate.studentName,
      courseTitle: certificate.courseTitle,
      completionDate: certificate.completionDate.toISOString(),
      issuedAt: certificate.issuedAt.toISOString(),
      verifiedCount: certificate.verifiedCount + 1,
      courseSlug: certificate.course.slug,
      templateUrl: certificate.templateUrl,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || 'Verification failed' }, { status: 500 });
  }
}
