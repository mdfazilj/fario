import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import {
  getUnifiedCourseProgress,
  getPhaseStatus,
} from '@/lib/courseProgress';
import FinalAssessment from '@/components/courses/FinalAssessment';
import { Lock, ArrowRight, ArrowLeft, ChevronRight, Sparkles } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface FinalAssessmentPageProps {
  params: {
    courseSlug: string;
  };
}

export default async function FinalAssessmentPage({ params }: FinalAssessmentPageProps) {
  const { courseSlug } = params;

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

  const progress = await getUnifiedCourseProgress(course.id);
  const phases = [...(course.phases || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );
  const totalPhases = phases.length;
  const completedPhasesCount = phases.filter(
    (p) => getPhaseStatus(phases, p.slug, progress) === 'completed'
  ).length;

  const allPhasesCompleted =
    totalPhases > 0 &&
    phases.every((p) => getPhaseStatus(phases, p.slug, progress) === 'completed');

  let parsedFinalConfig = null;
  if (course.finalAssessmentConfig) {
    if (typeof course.finalAssessmentConfig === 'string') {
      try { parsedFinalConfig = JSON.parse(course.finalAssessmentConfig); } catch {}
    } else {
      parsedFinalConfig = course.finalAssessmentConfig;
    }
  }

  return (
    <div className="w-full space-y-6">
      <nav
        className="flex items-center gap-1.5 text-xs font-mono text-[var(--slate)]"
        aria-label="Breadcrumb"
      >
        <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
          Courses
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <Link href={`/courses/${course.slug}`} className="hover:text-[var(--evergreen)] transition-colors truncate max-w-xs">
          {course.title}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <span className="text-[var(--ink)] font-bold truncate max-w-xs">Final Graded Assessment</span>
      </nav>

      {allPhasesCompleted ? (
        <FinalAssessment
          courseId={course.id}
          courseSlug={course.slug}
          courseTitle={course.title}
          config={parsedFinalConfig}
          initialAttempt={progress.finalQuizAttempt}
          isCompleted={progress.isCourseCompleted}
        />
      ) : (
        <div className="p-8 sm:p-10 bg-[var(--paper-warm)]/60 border-2 border-dashed border-[var(--hairline)] rounded-panel text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-300 text-[var(--slate)] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
              Final Exam Locked
            </span>
            <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
              Pass All Course Phases to Unlock Capstone
            </h1>
            <p className="text-xs text-[var(--slate)] leading-relaxed">
              You have completed <strong>{completedPhasesCount}</strong> of <strong>{totalPhases}</strong> phases. Sequential learning progression ensures all prerequisite concepts are mastered before attempting the final exam.
            </p>
          </div>

          {phases.length > 0 && (
            <div className="pt-2">
              <Link
                href={`/courses/${course.slug}`}
                className="btn-evergreen px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 rounded-control"
              >
                <span>Continue Course Curriculum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
