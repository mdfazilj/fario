import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import {
  getCourseProgress,
  getUnifiedCourseProgress,
  isPhaseUnlocked,
  getPhaseStatus,
  isPhaseLessonsCompleted,
} from '@/lib/courseProgress';
import PhaseAssessment from '@/components/courses/PhaseAssessment';
import {
  GraduationCap,
  ArrowLeft,
  ArrowRight,
  Lock,
  CheckCircle2,
  BookOpen,
  Clock,
  Layers,
  ChevronRight,
  FileText,
  Sparkles,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface PhasePageProps {
  params: {
    courseSlug: string;
    phaseSlug: string;
  };
}

export default async function PhaseDetailsPage({ params }: PhasePageProps) {
  const { courseSlug, phaseSlug } = params;

  // 1. Fetch course with full hierarchy
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: {
      phases: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
        include: {
          topics: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
            include: {
              subtopics: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
                include: {
                  lessons: {
                    where: { status: 'published' },
                    orderBy: { sortOrder: 'asc' },
                  },
                },
              },
              lessons: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
        },
      },
      topics: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
        include: {
          subtopics: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
          },
          lessons: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
          },
        },
      },
    },
  });

  if (!course || course.status !== 'published') {
    notFound();
  }

  // 2. Fetch server-side course progress (DB + cookie merge)
  const progress = await getUnifiedCourseProgress(course.id);

  const sortedPhases = [...(course.phases || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );

  // Check if phaseSlug matches an existing phase
  const phaseIndex = sortedPhases.findIndex((p) => p.slug === phaseSlug);
  const activePhase = phaseIndex >= 0 ? sortedPhases[phaseIndex] : null;

  // Backward-compatibility check: What if phaseSlug is actually a topicSlug?
  if (!activePhase) {
    // Check if topic exists in any phase or top-level
    for (const p of sortedPhases) {
      const matchingTopic = p.topics?.find((t) => t.slug === phaseSlug);
      if (matchingTopic) {
        redirect(`/courses/${course.slug}/${p.slug}/${matchingTopic.slug}`);
      }
    }

    const topLevelTopic = course.topics?.find((t) => t.slug === phaseSlug);
    if (topLevelTopic) {
      // Course has no phases; redirect or open directly
      redirect(`/courses/${course.slug}`);
    }

    notFound();
  }

  // 3. SERVER-SIDE PHASE ACCESS & LOCKING CHECK
  const phaseStatus = getPhaseStatus(sortedPhases, activePhase.slug, progress);
  const isLocked = phaseStatus === 'locked';

  // If locked, do not expose protected lesson content
  if (isLocked) {
    const prevPhase = phaseIndex > 0 ? sortedPhases[phaseIndex - 1] : null;

    return (
      <div className="w-full space-y-8">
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
          <span className="text-[var(--ink)] font-bold truncate max-w-xs">{activePhase.title}</span>
        </nav>

        <div className="p-8 sm:p-12 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800">
              Phase Access Locked
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--ink)]">
              {activePhase.title} is Protected
            </h1>
            <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
              To preserve curriculum integrity, you must complete the previous phase and pass its assessment test before unlocking these topics.
            </p>
          </div>

          {prevPhase && (
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={`/courses/${course.slug}/${prevPhase.slug}`}
                className="btn-evergreen px-5 py-2.5 text-xs font-semibold rounded-control shadow-xs inline-flex items-center gap-2"
              >
                <span>Go to {prevPhase.title} Assessment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href={`/courses/${course.slug}`}
                className="px-4 py-2.5 text-xs font-semibold text-[var(--slate)] hover:text-[var(--ink)] transition-colors"
              >
                Return to Course Overview
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. Phase is Available or Completed: Render Phase Details Screen
  const topics = activePhase.topics || [];
  const nextPhase = phaseIndex < sortedPhases.length - 1 ? sortedPhases[phaseIndex + 1] : null;
  const isPhaseCompleted = phaseStatus === 'completed';

  const quizResult = progress.quizScores[activePhase.slug];
  const initialScore = quizResult?.score;

  return (
    <div className="w-full space-y-8">
      {/* 1. Breadcrumbs */}
      <nav
        className="flex items-center gap-1.5 text-xs font-mono text-[var(--slate)] overflow-x-auto whitespace-nowrap pb-1"
        aria-label="Breadcrumb"
      >
        <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
          Courses
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <Link href={`/courses/${course.slug}`} className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[180px]">
          {course.title}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <span className="text-[var(--ink)] font-bold truncate max-w-xs">{activePhase.title}</span>
      </nav>

      {/* 2. Phase Header */}
      <header className="p-8 sm:p-10 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--slate)] hover:text-[var(--evergreen)] transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Course Overview</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--daylight)] border border-[var(--hairline)] text-[var(--slate)] rounded-control">
              Phase {phaseIndex + 1} of {sortedPhases.length}
            </span>
            {isPhaseCompleted ? (
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--mint)] border border-[var(--evergreen)]/30 text-[var(--evergreen)] rounded-control inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Phase Completed</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-50 border border-amber-300 text-amber-800 rounded-control inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>In Progress</span>
              </span>
            )}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-tight">
            {activePhase.title}
          </h1>
          {activePhase.description && (
            <p className="text-base sm:text-lg text-[var(--slate)] leading-relaxed max-w-3xl">
              {activePhase.description}
            </p>
          )}
        </div>
      </header>



      {/* 4. Phase Assessment & Knowledge Check Test (Screen 3 Requirement) */}
      {(() => {
        let parsedConfig = null;
        if (activePhase.assessmentConfig) {
          if (typeof activePhase.assessmentConfig === 'string') {
            try { parsedConfig = JSON.parse(activePhase.assessmentConfig); } catch {}
          } else {
            parsedConfig = activePhase.assessmentConfig;
          }
        }
        const lessonsGating = isPhaseLessonsCompleted(activePhase, progress);

        return (
          <PhaseAssessment
            courseSlug={course.slug}
            phaseSlug={activePhase.slug}
            phaseTitle={activePhase.title}
            nextPhaseSlug={nextPhase?.slug}
            nextPhaseTitle={nextPhase?.title}
            assessmentConfig={parsedConfig}
            initialPassed={isPhaseCompleted}
            initialScore={initialScore}
            isLessonsCompleted={lessonsGating.isReady}
            lessonsCompletedCount={lessonsGating.completedCount}
            lessonsTotalCount={lessonsGating.totalLessons}
          />
        );
      })()}
    </div>
  );
}
