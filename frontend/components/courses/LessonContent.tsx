'use client';

import React from 'react';
import Link from 'next/link';
import {
  Clock,
  Download,
  ArrowLeft,
  ArrowRight,
  FileText,
  ChevronRight,
} from 'lucide-react';
import VideoEmbed from './VideoEmbed';
import PracticeQuestions from './PracticeQuestions';

export interface LessonData {
  id: string;
  title: string;
  slug?: string | null;
  duration?: string | null;
  excerpt?: string | null;
  contentHtml: string;
  videoUrl?: string | null;
  downloadUrl?: string | null;
  downloadLabel?: string | null;
  practiceQuestions?: string | null;
}

export interface NavLessonTarget {
  courseSlug: string;
  phaseSlug?: string | null;
  topicSlug: string;
  subtopicSlug?: string | null;
  title: string;
}

interface LessonContentProps {
  courseTitle: string;
  courseSlug: string;
  phaseTitle?: string;
  phaseSlug?: string;
  topicTitle: string;
  topicSlug: string;
  subtopicTitle?: string | null;
  subtopicSlug?: string | null;
  lesson: LessonData;
  prevLesson?: NavLessonTarget | null;
  nextLesson?: NavLessonTarget | null;
}

export default function LessonContent({
  courseTitle,
  courseSlug,
  phaseTitle,
  phaseSlug,
  topicTitle,
  topicSlug,
  subtopicTitle,
  subtopicSlug,
  lesson,
  prevLesson,
  nextLesson,
}: LessonContentProps) {
  // Determine selected item's actual title (subtopic if viewing subtopic, topic title if viewing topic directly)
  const isViewingSubtopic = !!subtopicTitle && !!subtopicSlug;
  const displayTitle = isViewingSubtopic ? subtopicTitle : topicTitle;

  const topicUrl = phaseSlug
    ? `/courses/${courseSlug}/${phaseSlug}/${topicSlug}`
    : `/courses/${courseSlug}/${topicSlug}`;

  const phaseUrl = phaseSlug
    ? `/courses/${courseSlug}/${phaseSlug}`
    : `/courses/${courseSlug}`;

  return (
    <article className="flex-1 min-w-0 w-full py-6 px-4 sm:px-8 space-y-8">
      {/* 1. Breadcrumbs showing exact hierarchy */}
      <nav
        className="flex items-center gap-1.5 text-xs font-mono text-[var(--slate)] overflow-x-auto whitespace-nowrap pb-2"
        aria-label="Breadcrumb"
      >
        <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
          Courses
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
        <Link
          href={`/courses/${courseSlug}`}
          className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[160px]"
        >
          {courseTitle}
        </Link>

        {phaseTitle && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
            <Link
              href={phaseUrl}
              className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[180px]"
            >
              {phaseTitle}
            </Link>
          </>
        )}

        <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
        {isViewingSubtopic ? (
          <Link
            href={topicUrl}
            className="hover:text-[var(--evergreen)] transition-colors truncate max-w-[160px]"
          >
            {topicTitle}
          </Link>
        ) : (
          <span className="text-[var(--ink)] font-bold truncate max-w-[200px]">
            {topicTitle}
          </span>
        )}

        {isViewingSubtopic && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
            <span className="text-[var(--ink)] font-bold truncate max-w-[200px]">
              {subtopicTitle}
            </span>
          </>
        )}
      </nav>

      {/* 2. Lesson Header */}
      <header className="space-y-4 border-b border-[var(--hairline)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--paper-warm)] border border-[var(--hairline)] text-[var(--evergreen)] rounded-control uppercase tracking-wider">
            {isViewingSubtopic ? topicTitle : phaseTitle || courseTitle}
          </span>
          {lesson.duration && (
            <span className="px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--daylight)] border border-[var(--hairline)] text-[var(--slate)] rounded-control inline-flex items-center gap-1 uppercase tracking-wider">
              <Clock className="w-3 h-3" />
              <span>{lesson.duration}</span>
            </span>
          )}
        </div>

        {/* Selected Item's Actual Title - Never generic placeholder numbering */}
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--ink)] tracking-tight leading-tight">
          {displayTitle}
        </h1>

        {lesson.excerpt && (
          <p className="text-base sm:text-lg text-[var(--slate)] leading-relaxed font-normal">
            {lesson.excerpt}
          </p>
        )}
      </header>

      {/* 3. Responsive Video Embed (if present) */}
      {lesson.videoUrl && (
        <VideoEmbed url={lesson.videoUrl} title={displayTitle} />
      )}

      {/* 4. Downloadable Attachment Card (if present) */}
      {lesson.downloadUrl && (
        <div className="p-4 sm:p-5 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-panel shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-control bg-[var(--mint)] border border-[var(--evergreen)]/20 flex items-center justify-center text-[var(--evergreen)] shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)] block">
                Lesson Resource Attachment
              </span>
              <h4 className="font-display font-bold text-sm text-[var(--ink)]">
                {lesson.downloadLabel || 'Download Companion Study Guide'}
              </h4>
            </div>
          </div>

          <a
            href={lesson.downloadUrl}
            target="_blank"
            download
            rel="noreferrer"
            className="btn-evergreen px-4 py-2 text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Resource</span>
          </a>
        </div>
      )}

      {/* 5. Main Rich Text Prose Content (Expanded full workspace) */}
      <div
        className="prose-fairo max-w-none space-y-5 text-sm sm:text-base text-[var(--ink)] leading-relaxed"
        dangerouslySetInnerHTML={{
          __html:
            lesson.contentHtml ||
            '<p>Lesson content is currently being prepared in the CMS.</p>',
        }}
      />

      {/* 6. Interactive Practice Questions (if present) */}
      {lesson.practiceQuestions && (
        <PracticeQuestions questionsJson={lesson.practiceQuestions} />
      )}

      {/* 7. Previous / Next Lesson Footer Navigation */}
      <footer className="pt-8 border-t border-[var(--hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prevLesson ? (
          <Link
            href={
              prevLesson.phaseSlug
                ? prevLesson.topicSlug
                  ? prevLesson.subtopicSlug
                    ? `/courses/${prevLesson.courseSlug}/${prevLesson.phaseSlug}/${prevLesson.topicSlug}/${prevLesson.subtopicSlug}`
                    : `/courses/${prevLesson.courseSlug}/${prevLesson.phaseSlug}/${prevLesson.topicSlug}`
                  : `/courses/${prevLesson.courseSlug}/${prevLesson.phaseSlug}`
                : prevLesson.subtopicSlug
                ? `/courses/${prevLesson.courseSlug}/${prevLesson.topicSlug}/${prevLesson.subtopicSlug}`
                : `/courses/${prevLesson.courseSlug}/${prevLesson.topicSlug}`
            }
            className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:border-[var(--evergreen)] transition-all group flex flex-col justify-between space-y-1 text-left"
          >
            <span className="text-[10px] font-mono font-bold text-[var(--slate)] uppercase inline-flex items-center gap-1 group-hover:text-[var(--evergreen)]">
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" />
              <span>Previous</span>
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] line-clamp-1">
              {prevLesson.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextLesson && (
          <Link
            href={
              nextLesson.phaseSlug
                ? nextLesson.topicSlug
                  ? nextLesson.subtopicSlug
                    ? `/courses/${nextLesson.courseSlug}/${nextLesson.phaseSlug}/${nextLesson.topicSlug}/${nextLesson.subtopicSlug}`
                    : `/courses/${nextLesson.courseSlug}/${nextLesson.phaseSlug}/${nextLesson.topicSlug}`
                  : `/courses/${nextLesson.courseSlug}/${nextLesson.phaseSlug}`
                : nextLesson.subtopicSlug
                ? `/courses/${nextLesson.courseSlug}/${nextLesson.topicSlug}/${nextLesson.subtopicSlug}`
                : `/courses/${nextLesson.courseSlug}/${nextLesson.topicSlug}`
            }
            className="p-4 bg-[var(--paper)] border border-[var(--hairline)] rounded-control hover:border-[var(--evergreen)] transition-all group flex flex-col justify-between space-y-1 text-right sm:col-start-2"
          >
            <span className="text-[10px] font-mono font-bold text-[var(--slate)] uppercase inline-flex items-center justify-end gap-1 group-hover:text-[var(--evergreen)]">
              <span>Next</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
            <span className="font-display font-bold text-sm text-[var(--ink)] line-clamp-1">
              {nextLesson.title}
            </span>
          </Link>
        )}
      </footer>
    </article>
  );
}
