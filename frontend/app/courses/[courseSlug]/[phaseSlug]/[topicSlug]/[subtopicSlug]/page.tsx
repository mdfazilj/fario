import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCourseProgress, getPhaseStatus } from '@/lib/courseProgress';
import LessonContent, { LessonData, NavLessonTarget } from '@/components/courses/LessonContent';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Layers, ChevronRight, Lock } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface SubtopicPageProps {
  params: {
    courseSlug: string;
    phaseSlug: string;
    topicSlug: string;
    subtopicSlug: string;
  };
}

export default async function SubtopicLessonPage({ params }: SubtopicPageProps) {
  const { courseSlug, phaseSlug, topicSlug, subtopicSlug } = params;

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

  // 3. Find active topic & active subtopic
  const activeTopic = activePhase.topics?.find((t) => t.slug === topicSlug);
  if (!activeTopic) {
    notFound();
  }

  const activeSubtopic = activeTopic.subtopics?.find((st) => st.slug === subtopicSlug);
  if (!activeSubtopic) {
    notFound();
  }

  // 4. Extract lesson data
  const subtopicLesson = activeSubtopic.lessons?.[0];
  const lessonData: LessonData = subtopicLesson || {
    id: activeSubtopic.id,
    title: activeSubtopic.title,
    slug: activeSubtopic.slug,
    duration: '10 mins',
    excerpt: activeSubtopic.description || '',
    contentHtml: `<p>${activeSubtopic.description || 'Lesson materials are being actively finalized in the CMS.'}</p>`,
    videoUrl: null,
    downloadUrl: null,
    downloadLabel: null,
    practiceQuestions: null,
  };

  // 5. Build sequential navigation across subtopics in this topic & phase
  const allSubtopicsInTopic = activeTopic.subtopics || [];
  const currentSubIndex = allSubtopicsInTopic.findIndex((st) => st.slug === activeSubtopic.slug);

  let prevLessonTarget: NavLessonTarget | null = null;
  let nextLessonTarget: NavLessonTarget | null = null;

  if (currentSubIndex > 0) {
    const prevSt = allSubtopicsInTopic[currentSubIndex - 1];
    prevLessonTarget = {
      courseSlug: course.slug,
      phaseSlug: activePhase.slug,
      topicSlug: activeTopic.slug,
      subtopicSlug: prevSt.slug,
      title: prevSt.title,
    };
  } else {
    // Previous can link to previous topic in phase
    const allTopics = activePhase.topics || [];
    const tIdx = allTopics.findIndex((t) => t.slug === activeTopic.slug);
    if (tIdx > 0) {
      const prevTopic = allTopics[tIdx - 1];
      const prevTopicSub = prevTopic.subtopics?.[prevTopic.subtopics.length - 1];
      prevLessonTarget = {
        courseSlug: course.slug,
        phaseSlug: activePhase.slug,
        topicSlug: prevTopic.slug,
        subtopicSlug: prevTopicSub?.slug || null,
        title: prevTopicSub ? prevTopicSub.title : prevTopic.title,
      };
    }
  }

  if (currentSubIndex < allSubtopicsInTopic.length - 1) {
    const nextSt = allSubtopicsInTopic[currentSubIndex + 1];
    nextLessonTarget = {
      courseSlug: course.slug,
      phaseSlug: activePhase.slug,
      topicSlug: activeTopic.slug,
      subtopicSlug: nextSt.slug,
      title: nextSt.title,
    };
  } else {
    // Next can link to next topic in phase, or phase assessment if last topic
    const allTopics = activePhase.topics || [];
    const tIdx = allTopics.findIndex((t) => t.slug === activeTopic.slug);
    if (tIdx < allTopics.length - 1) {
      const nextTopic = allTopics[tIdx + 1];
      const nextTopicSub = nextTopic.subtopics?.[0];
      nextLessonTarget = {
        courseSlug: course.slug,
        phaseSlug: activePhase.slug,
        topicSlug: nextTopic.slug,
        subtopicSlug: nextTopicSub?.slug || null,
        title: nextTopicSub ? nextTopicSub.title : nextTopic.title,
      };
    } else {
      // Last lesson in phase -> Link to Phase Assessment!
      nextLessonTarget = {
        courseSlug: course.slug,
        phaseSlug: activePhase.slug,
        topicSlug: '',
        subtopicSlug: null,
        title: `${activePhase.title} Assessment`,
      };
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Back button to Topic details (Screen 4) */}
      <div>
        <Link
          href={`/courses/${course.slug}/${activePhase.slug}/${activeTopic.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--slate)] hover:text-[var(--evergreen)] transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to {activeTopic.title}</span>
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
          subtopicTitle={activeSubtopic.title}
          subtopicSlug={activeSubtopic.slug}
          lesson={lessonData}
          prevLesson={prevLessonTarget}
          nextLesson={nextLessonTarget}
        />
      </main>
    </div>
  );
}
