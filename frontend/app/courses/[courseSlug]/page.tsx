import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import {
  getCourseProgress,
  getUnifiedCourseProgress,
  getPhaseStatus,
  isFinalAssessmentUnlocked,
} from '@/lib/courseProgress';
import {
  Clock,
  ChevronRight,
  Award,
  Play,
  ArrowRight,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface CourseOverviewPageProps {
  params: {
    courseSlug: string;
  };
  searchParams?: {
    phase?: string;
    topic?: string;
  };
}

export default async function CourseOverviewPage({ params, searchParams }: CourseOverviewPageProps) {
  const { courseSlug } = params;
  const initialPhaseSlug = searchParams?.phase || '';
  const initialTopicSlug = searchParams?.topic || '';

  // 1. Fetch course from database with ordered phases and topics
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

  // 2. Fetch user's server-verified course progress (DB + cookie merge)
  const progress = await getUnifiedCourseProgress(course.id);

  // 3. Normalize phases list
  const rawPhases = (course.phases as any[]) || [];
  const phases = [...rawPhases].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  // Calculate stats
  const totalPhases = phases.length;
  const completedPhasesCount = phases.filter(
    (p) => getPhaseStatus(phases, p.slug, progress) === 'completed'
  ).length;

  const progressPercent = totalPhases > 0 ? Math.round((completedPhasesCount / totalPhases) * 100) : 0;

  // Compute dynamic Start button destination (Requirement 3):
  // First available phase -> first topic -> first subtopic or valid standalone lesson
  let startUrl = `/courses/${course.slug}`;
  if (phases.length > 0) {
    let targetPhase = phases[0];
    for (const p of phases) {
      const status = getPhaseStatus(phases, p.slug, progress);
      if (status === 'available') {
        targetPhase = p;
        break;
      }
    }
    const topics = (targetPhase.topics || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    if (topics.length > 0) {
      const firstTopic = topics[0];
      const subtopics = (firstTopic.subtopics || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      if (subtopics.length > 0) {
        startUrl = `/courses/${course.slug}/${targetPhase.slug}/${firstTopic.slug}/${subtopics[0].slug}`;
      } else {
        startUrl = `/courses/${course.slug}/${targetPhase.slug}/${firstTopic.slug}`;
      }
    } else {
      startUrl = `/courses/${course.slug}/${targetPhase.slug}`;
    }
  }

  return (
    <div className="w-full space-y-8">
      {/* 1. Breadcrumbs */}
      <nav
        className="flex items-center gap-1.5 text-xs font-mono text-[var(--slate)]"
        aria-label="Breadcrumb"
      >
        <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
          Courses
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
        <span className="text-[var(--ink)] font-bold truncate max-w-xs">{course.title}</span>
      </nav>

      {/* 2. Course Header & Overview (Requirement 2 & 3: Course Title, Subtitle, and Prominent Start Button) */}
      <header className="p-8 sm:p-10 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card space-y-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {course.category && (
            <span className="px-2.5 py-1 font-bold text-[var(--evergreen)] bg-[var(--mint)] border border-[var(--evergreen)]/20 rounded-control uppercase tracking-wider">
              {course.category}
            </span>
          )}
          {course.difficulty && (
            <span className="px-2.5 py-1 text-[var(--slate)] bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control uppercase tracking-wider">
              {course.difficulty}
            </span>
          )}
          {course.duration && (
            <span className="px-2.5 py-1 text-[var(--slate)] bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[var(--slate)]" />
              <span>{course.duration}</span>
            </span>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-tight">
            {course.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--slate)] leading-relaxed max-w-3xl">
            {course.shortDescription}
          </p>
        </div>

        {/* PROMINENT START BUTTON (Requirement 2 & 3) */}
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <Link
            href={startUrl}
            id="start-course-btn"
            className="btn-evergreen px-8 py-3.5 text-sm sm:text-base font-bold rounded-control shadow-md hover:shadow-lg inline-flex items-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{completedPhasesCount > 0 ? 'Continue' : 'Start'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {progress.isCourseCompleted && (
            <Link
              href={`/courses/${course.slug}/certificate`}
              className="px-5 py-3.5 text-sm font-bold rounded-control bg-[var(--paper)] border border-[var(--evergreen)]/40 hover:bg-[var(--mint)] text-[var(--evergreen)] inline-flex items-center gap-2 transition-colors shadow-xs"
            >
              <Award className="w-4 h-4" />
              <span>View Course Certificate</span>
            </Link>
          )}
        </div>

        {/* Overall Progress Bar */}
        {totalPhases > 0 && (
          <div className="p-4 bg-[var(--daylight)]/70 border border-[var(--hairline)] rounded-control space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="font-bold text-[var(--ink)]">Curriculum Progression</span>
              <span className="text-[var(--slate)]">
                {completedPhasesCount} of {totalPhases} Phases Completed ({progressPercent}%)
              </span>
            </div>
            <div className="w-full h-2 bg-[var(--hairline)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--evergreen)] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
