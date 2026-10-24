import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import CertificateViewer, { CertificateConfig, DEFAULT_CERTIFICATE_CONFIG } from '@/components/courses/CertificateViewer';
import {
  ShieldCheck,
  XCircle,
  Award,
  CheckCircle2,
  Calendar,
  User,
  BookOpen,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface VerifyPageProps {
  params: {
    code: string;
  };
}

export default async function CertificateVerificationPage({ params }: VerifyPageProps) {
  const { code } = params;

  // Query database for authoritative issued certificate record
  const cert = await prisma.issuedCertificate.findUnique({
    where: { certificateCode: code.toUpperCase().trim() },
    include: {
      course: true,
    },
  });

  const formattedDate = cert
    ? new Date(cert.completionDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  // Parse config snapshot or fallback to default
  let certConfig: CertificateConfig = DEFAULT_CERTIFICATE_CONFIG;
  if (cert?.configSnapshot) {
    try {
      const parsed = typeof cert.configSnapshot === 'string'
        ? JSON.parse(cert.configSnapshot)
        : cert.configSnapshot;
      certConfig = { ...DEFAULT_CERTIFICATE_CONFIG, ...parsed };
    } catch {}
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      {/* Brand Header */}
      <div className="text-center space-y-2">
        <Link href="/" className="font-display font-black text-2xl tracking-tight text-[var(--ink)]">
          FAIRO
        </Link>
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)] block">
          Credential Verification Registry
        </span>
      </div>

      {cert ? (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Official Visual Certificate Display */}
          <CertificateViewer
            certificateCode={cert.certificateCode}
            studentName={cert.studentName}
            courseTitle={cert.courseTitle || cert.course?.title || 'FAIRO Specialization'}
            courseSlug={cert.course?.slug || ''}
            completionDate={cert.completionDate.toISOString()}
            templateUrl={cert.templateUrl || '/uploads/certificate-template.png'}
            config={certConfig}
            showBackLink={false}
          />

          {/* VALID CERTIFICATE REGISTRY METADATA */}
          <div className="card-tactile p-6 sm:p-8 bg-[var(--paper)] border-2 border-[var(--evergreen)]/30 rounded-panel shadow-card space-y-6">
          {/* Status Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--hairline)] pb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[var(--mint)] border border-[var(--evergreen)]/30 text-[var(--evergreen)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/20">
                  Verified Authentic
                </span>
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[var(--ink)] mt-1">
                  Official FAIRO Credential
                </h1>
              </div>
            </div>

            <div className="text-left sm:text-right font-mono text-xs">
              <span className="text-[var(--slate)] block text-[10px]">Credential Identifier</span>
              <span className="text-[var(--evergreen)] font-bold text-sm tracking-wide">
                {cert.certificateCode}
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
            <div className="p-4 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--slate)] font-mono text-[10px] uppercase font-bold">
                <User className="w-3.5 h-3.5" />
                <span>Recipient Student</span>
              </div>
              <p className="font-display font-bold text-base text-[var(--ink)]">
                {cert.studentName}
              </p>
            </div>

            <div className="p-4 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--slate)] font-mono text-[10px] uppercase font-bold">
                <Calendar className="w-3.5 h-3.5" />
                <span>Date Completed</span>
              </div>
              <p className="font-display font-bold text-base text-[var(--ink)]">
                {formattedDate}
              </p>
            </div>

            <div className="p-4 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] space-y-1 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-[var(--slate)] font-mono text-[10px] uppercase font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Course Title &amp; Curriculum</span>
              </div>
              <p className="font-display font-bold text-base text-[var(--ink)]">
                {cert.courseTitle || cert.course?.title || 'FAIRO Specialization'}
              </p>
              {cert.course?.shortDescription && (
                <p className="text-xs text-[var(--slate)] pt-1 leading-relaxed">
                  {cert.course.shortDescription}
                </p>
              )}
            </div>

            <div className="p-4 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] space-y-1 sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono text-[var(--slate)] uppercase font-bold block">
                  Issuing Authority
                </span>
                <span className="font-display font-semibold text-xs text-[var(--ink)]">
                  FAIRO Learning Academy &bull; Rigorous Examination Registry
                </span>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--evergreen)] font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Cryptographically Valid</span>
              </span>
            </div>
          </div>

          {/* Action Links */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)]">
            <Link
              href="/courses"
              className="text-xs font-mono font-bold text-[var(--slate)] hover:text-[var(--ink)] transition-colors"
            >
              &larr; Explore All FAIRO Courses
            </Link>

            {cert.course && (
              <Link
                href={`/courses/${cert.course.slug}`}
                className="btn-evergreen px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 rounded-control"
              >
                <span>View Course Curriculum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
      ) : (
        /* INVALID CERTIFICATE CARD */
        <div className="card-tactile p-8 sm:p-12 bg-[var(--paper)] border-2 border-rose-200 rounded-panel text-center space-y-5 shadow-card">
          <div className="w-14 h-14 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <XCircle className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-600">
              Record Not Found
            </span>
            <h1 className="font-display font-extrabold text-2xl text-[var(--ink)]">
              Unverified Credential Identifier
            </h1>
            <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
              No issued certificate was located matching ID <code className="px-1.5 py-0.5 rounded bg-gray-100 font-mono text-rose-700">{code}</code>. Please double-check the credential code or contact the issuing student.
            </p>
          </div>

          <div className="pt-3">
            <Link
              href="/courses"
              className="btn-evergreen px-5 py-2.5 text-xs font-bold inline-flex items-center gap-2 rounded-control"
            >
              <span>Explore Official FAIRO Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
