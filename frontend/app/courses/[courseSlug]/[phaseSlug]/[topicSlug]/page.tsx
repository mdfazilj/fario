import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCourseProgress, getPhaseStatus } from '@/lib/courseProgress';
import LessonContent, { LessonData, NavLessonTarget } from '@/components/courses/LessonContent';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Layers,
  ChevronRight,
  Lock,
  CheckCircle2,
  FileText,
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface TopicDetailsPageProps {
  params: {
    courseSlug: string;
    phaseSlug: string;
    topicSlug: string;
  };
}

export default async function TopicDetailsPage({ params }: TopicDetailsPageProps) {
  const { courseSlug, phaseSlug, topicSlug } = params;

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
    },
  });

  if (!course || course.status !== 'published') {
    notFound();
  }

  // 2. Fetch server progress and verify phase is unlocked
  const progress = getCourseProgress();
  const sortedPhases = [...(course.phases || [])].sort(
    (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
  );

  const phaseIndex = sortedPhases.findIndex((p) => p.slug === phaseSlug);
  const activePhase = phaseIndex >= 0 ? sortedPhases[phaseIndex] : null;

  if (!activePhase) {
    notFound();
  }

  // Server-side phase lock check
  const phaseStatus = getPhaseStatus(sortedPhases, activePhase.slug, progress);
  if (phaseStatus === 'locked') {
    redirect(`/courses/${course.slug}/${activePhase.slug}`);
  }

  // 3. Find active topic belonging ONLY to this phase
  const activeTopic = activePhase.topics?.find((t) => t.slug === topicSlug);
  if (!activeTopic) {
    notFound();
  }

  const subtopics = activeTopic.subtopics || [];
  const hasSubtopics = subtopics.length > 0;

  // --------------------------------------------------------------------------
  // CASE A: Topic has subtopics -> Render Screen 4: Topic Details (Subtopics list)
  // --------------------------------------------------------------------------
  if (hasSubtopics) {
    return (
      <div className="w-full space-y-8">
        {/* Breadcrumbs */}
        <nav
          className="flex items-center gap-1.5 text-xs font-mono text-[var(--slate)] overflow-x-auto whitespace-nowrap pb-1"
          aria-label="Breadcrumb"
        >
          <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
            Courses
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
          <Link href={`/courses/${course.slug}`} className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[160px]">
            {course.title}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
          <Link href={`/courses/${course.slug}/${activePhase.slug}`} className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[160px]">
            {activePhase.title}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
          <span className="text-[var(--ink)] font-bold truncate max-w-xs">{activeTopic.title}</span>
        </nav>

        {/* Topic Header */}
        <header className="p-8 sm:p-10 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <Link
              href={`/courses/${course.slug}/${activePhase.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--slate)] hover:text-[var(--evergreen)] transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to {activePhase.title}</span>
            </Link>

            <span className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider bg-[var(--daylight)] border border-[var(--hairline)] text-[var(--slate)] rounded-control">
              {subtopics.length} {subtopics.length === 1 ? 'Subtopic' : 'Subtopics'} Available
            </span>
          </div>

          <div className="space-y-3 pt-2">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-tight">
              {activeTopic.title}
            </h1>
            {activeTopic.description && (
              <p className="text-base sm:text-lg text-[var(--slate)] leading-relaxed max-w-3xl">
                {activeTopic.description}
              </p>
            )}
          </div>
        </header>

        {/* Guidance to select subtopic from sidebar (Requirement 2 & 3: Do not render subtopic cards in main content area) */}
        <div className="p-8 text-center bg-[var(--paper-warm)]/60 border border-[var(--hairline)] rounded-panel space-y-3">
          <Layers className="w-8 h-8 text-[var(--evergreen)] mx-auto opacity-70" />
          <h2 className="font-display font-bold text-lg text-[var(--ink)]">
            Explore Subtopics in Sidebar
          </h2>
          <p className="text-xs text-[var(--slate)] max-w-md mx-auto leading-relaxed">
            This topic contains {subtopics.length} learning modules. Select any subtopic from the left navigation sidebar to view its dedicated lesson.
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // CASE B: Topic has NO subtopics -> Open Lesson Content Directly! (Screen 4 requirement)
  // --------------------------------------------------------------------------
  const topicLesson = activeTopic.lessons?.[0];
  const lessonData: LessonData = topicLesson || {
    id: activeTopic.id,
    title: activeTopic.title,
    slug: activeTopic.slug,
    duration: '15 mins',
    excerpt: activeTopic.description || '',
    contentHtml: `<p>${activeTopic.description || 'Lesson content is currently being prepared in the CMS.'}</p>`,
    videoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    practiceQuestions: null,
  };

  // Find next/prev topics in this phase
  const allTopicsInPhase = activePhase.topics || [];
  const currentTopicIndex = allTopicsInPhase.findIndex((t) => t.slug === activeTopic.slug);

  const prevTopic = currentTopicIndex > 0 ? allTopicsInPhase[currentTopicIndex - 1] : null;
  const nextTopic = currentTopicIndex < allTopicsInPhase.length - 1 ? allTopicsInPhase[currentTopicIndex + 1] : null;

  const prevLessonTarget: NavLessonTarget | null = prevTopic
    ? {
        courseSlug: course.slug,
        phaseSlug: activePhase.slug,
        topicSlug: prevTopic.slug,
        subtopicSlug: prevTopic.subtopics?.[0]?.slug || null,
        title: prevTopic.title,
      }
    : null;

  const nextLessonTarget: NavLessonTarget | null = nextTopic
    ? {
        courseSlug: course.slug,
        phaseSlug: activePhase.slug,
        topicSlug: nextTopic.slug,
        subtopicSlug: nextTopic.subtopics?.[0]?.slug || null,
        title: nextTopic.title,
      }
    : null;

  return (
    <div className="w-full space-y-6">
      {/* Back button */}
      <div>
        <Link
          href={`/courses/${course.slug}/${activePhase.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--slate)] hover:text-[var(--evergreen)] transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to {activePhase.title}</span>
        </Link>
      </div>

      <main className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card overflow-hidden">
        <LessonContent
          courseTitle={course.title}
          courseSlug={course.slug}
          phaseTitle={activePhase.title}
          phaseSlug={activePhase.slug}
          topicTitle={activeTopic.title}
          topicSlug={activeTopic.slug}
          subtopicTitle={null}
          subtopicSlug={null}
          lesson={lessonData}
          prevLesson={prevLessonTarget}
          nextLesson={nextLessonTarget}
        />
      </main>
    </div>
  );
}
