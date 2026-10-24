import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSessionFromCookies } from '@/lib/auth';
import {
  getUnifiedCourseProgress,
  generateCertificateCode,
} from '@/lib/courseProgress';
import CertificateViewer, { CertificateConfig } from '@/components/courses/CertificateViewer';
import {
  Lock,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Award,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface CertificatePageProps {
  params: {
    courseSlug: string;
  };
}

export default async function CourseCertificatePage({ params }: CertificatePageProps) {
  const { courseSlug } = params;

  // 1. Fetch course
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      phases: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!course || course.status !== 'published') {
    notFound();
  }

  // 2. Validate authenticated user session
  const session = getSessionFromCookies();
  if (!session) {
    redirect(`/login?from=/courses/${course.slug}/certificate`);
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    redirect(`/login?from=/courses/${course.slug}/certificate`);
  }

  // 3. Check enrollment & course completion progress
  const progress = await getUnifiedCourseProgress(course.id);
  const enrollment = await prisma.courseEnrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  const isCompleted =
    enrollment?.status === 'completed' ||
    progress.isCourseCompleted ||
    (progress.finalQuizAttempt && progress.finalQuizAttempt.passed);

  // If not completed, prevent access and display prerequisite explanation
  if (!isCompleted) {
    return (
      <div className="w-full space-y-8">
        <Link
          href={`/courses/${course.slug}`}
          className="text-xs font-mono font-bold text-[var(--evergreen)] inline-flex items-center gap-1.5 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Course Overview</span>
        </Link>

        <div className="p-8 sm:p-10 bg-[var(--paper)] border-2 border-dashed border-amber-300 rounded-panel text-center space-y-5 shadow-card">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800">
              Certificate Locked
            </span>
            <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
              Course Completion Requirements Not Met
            </h1>
            <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
              Official certificates of completion are issued strictly after a student passes all required course phases and the final graded capstone assessment on the server.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href={`/courses/${course.slug}`}
              className="btn-evergreen px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2 rounded-control"
            >
              <span>Return to Course &amp; Complete Phases</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Retrieve or Atomically Issue Certificate
  let cert = await prisma.issuedCertificate.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  const defaultTemplateUrl = course.certificateTemplateUrl || '/uploads/certificate-template.jpg';
  const defaultLayoutConfig: CertificateConfig = {
    nameX: 50,
    nameY: 56,
    nameFontSize: 34,
    nameFontColor: '#1E3A2F',
    nameFontFamily: 'serif',
    nameAlign: 'center',
    dateX: 26,
    dateY: 80,
    dateFontSize: 14,
    dateFontColor: '#24332C',
    titleX: 50,
    titleY: 66,
    titleFontSize: 16,
    titleFontColor: '#52605B',
    codeX: 50,
    codeY: 90,
    codeFontSize: 11,
    codeFontColor: '#7B8883',
  };

  let activeLayout = defaultLayoutConfig;
  if (course.certificateConfig) {
    if (typeof course.certificateConfig === 'object') {
      activeLayout = { ...defaultLayoutConfig, ...(course.certificateConfig as Record<string, any>) };
    } else {
      try {
        activeLayout = { ...defaultLayoutConfig, ...JSON.parse(course.certificateConfig as string) };
      } catch {}
    }
  }

  if (!cert) {
    // Generate unique code & authoritative server completion timestamp
    const certCode = generateCertificateCode();
    const completionTimestamp = enrollment?.completedAt || new Date();

    cert = await prisma.issuedCertificate.create({
      data: {
        certificateCode: certCode,
        userId: session.userId,
        courseId: course.id,
        studentName: user.name || 'FAIRO Scholar',
        courseTitle: course.title,
        completionDate: completionTimestamp,
        templateUrl: defaultTemplateUrl,
        configSnapshot: JSON.stringify(activeLayout),
      },
    });
  }

  // Parse certificate config from snapshot if present
  let certConfig = activeLayout;
  if (cert.configSnapshot) {
    try {
      certConfig = { ...defaultLayoutConfig, ...JSON.parse(cert.configSnapshot) };
    } catch {}
  }

  return (
    <div className="w-full space-y-6">
      <CertificateViewer
        certificateCode={cert.certificateCode}
        studentName={cert.studentName}
        courseTitle={course.title}
        courseSlug={course.slug}
        completionDate={cert.completionDate.toISOString()}
        templateUrl={cert.templateUrl || defaultTemplateUrl}
        config={certConfig}
      />
    </div>
  );
}
