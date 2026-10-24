import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getSessionFromCookies } from '@/lib/auth';
import { checkCertificateEligibility } from '@/lib/courseProgress';
import CertificateViewer, { CertificateConfig, DEFAULT_CERTIFICATE_CONFIG } from '@/components/courses/CertificateViewer';
import ClaimCertificateButton from '@/components/courses/ClaimCertificateButton';
import {
  Lock,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Award,
  Sparkles,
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

  // 3. Authoritative server-side eligibility check
  const eligibility = await checkCertificateEligibility(session.userId, course.id);

  // If not eligible, prevent access and display prerequisite explanation
  if (!eligibility.eligible) {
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
              {eligibility.reason ||
                'Official certificates of completion are issued strictly after a student passes all required course phases and the final graded capstone assessment on the server.'}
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

  // 4. Retrieve existing issued certificate (Do not auto-issue on GET)
  const cert = await prisma.issuedCertificate.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
  });

  const defaultTemplateUrl = course.certificateTemplateUrl || '/uploads/certificate-template.png';
  const defaultLayoutConfig: CertificateConfig = DEFAULT_CERTIFICATE_CONFIG;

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

  // If eligible but not yet issued, prompt the user to claim it deliberately via POST
  if (!cert) {
    return (
      <div className="w-full space-y-8 max-w-2xl mx-auto py-8">
        <Link
          href={`/courses/${course.slug}`}
          className="text-xs font-mono font-bold text-[var(--evergreen)] inline-flex items-center gap-1.5 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Course Overview</span>
        </Link>

        <div className="card-tactile p-8 sm:p-12 bg-[var(--paper)] border-2 border-[var(--evergreen)]/30 rounded-panel text-center space-y-6 shadow-card">
          <div className="w-16 h-16 rounded-full bg-[var(--mint)] border border-[var(--evergreen)]/30 text-[var(--evergreen)] flex items-center justify-center mx-auto shadow-sm">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <span className="px-3 py-1 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/20 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Course Requirements Fulfilled</span>
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)]">
              Your Certificate Is Ready to Issue
            </h1>
            <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
              Congratulations, <strong className="text-[var(--ink)]">{user.name}</strong>! You have satisfied all curriculum prerequisites and passed the final graded capstone assessment for <em>{course.title}</em>.
            </p>
          </div>

          <div className="pt-2">
            <ClaimCertificateButton courseSlug={course.slug} />
          </div>
        </div>
      </div>
    );
  }

  // Parse certificate config from snapshot if present
  let certConfig = activeLayout;
  if (cert.configSnapshot) {
    try {
      const parsedSnapshot = typeof cert.configSnapshot === 'string'
        ? JSON.parse(cert.configSnapshot)
        : cert.configSnapshot;
      certConfig = { ...defaultLayoutConfig, ...parsedSnapshot };
    } catch {}
  }

  return (
    <div className="w-full space-y-6">
      <CertificateViewer
        certificateCode={cert.certificateCode}
        studentName={cert.studentName}
        courseTitle={cert.courseTitle}
        courseSlug={course.slug}
        completionDate={cert.completionDate.toISOString()}
        templateUrl={cert.templateUrl || defaultTemplateUrl}
        config={certConfig}
      />
    </div>
  );
}

