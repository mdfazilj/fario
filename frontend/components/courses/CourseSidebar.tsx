'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ArrowLeft,
  FileText,
  Award,
  CheckCircle2,
  Lock,
  Sparkles,
  Layers,
  GraduationCap,
  BookOpen,
} from 'lucide-react';

import { useCourseNavigation } from './CourseNavigationContext';

export interface LessonItem {
  id: string;
  title: string;
  slug?: string | null;
  duration?: string | null;
}

export interface SubtopicItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  status?: string;
  sortOrder?: number;
  lessons?: LessonItem[];
}

export interface TopicItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  status?: string;
  sortOrder?: number;
  subtopics: SubtopicItem[];
  lessons?: LessonItem[];
}

export interface PhaseItem {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  status?: string;
  sortOrder?: number;
  topics: TopicItem[];
}

export interface CourseSidebarProps {
  courseTitle: string;
  courseSlug: string;
  phases: PhaseItem[];
  activePhaseSlug?: string;
  activeTopicSlug?: string;
  activeSubtopicSlug?: string;
  completedPhases?: string[];
  completedLessons?: string[];
  isCourseCompleted?: boolean;
}

export default function CourseSidebar({
  courseTitle,
  courseSlug,
  phases = [],
  activePhaseSlug: propActivePhase,
  activeTopicSlug: propActiveTopic,
  activeSubtopicSlug: propActiveSubtopic,
  completedPhases = [],
  completedLessons = [],
  isCourseCompleted = false,
}: CourseSidebarProps) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Consume shared CourseNavigationContext
  const {
    activePhaseSlug: contextActivePhase,
    activeTopicSlug: contextActiveTopic,
    expandedPhases: contextExpandedPhases,
    expandedTopics: contextExpandedTopics,
    selectPhase,
    selectTopic,
    togglePhaseExpand,
    toggleTopicExpand,
    isPhaseActive,
    isTopicActive,
  } = useCourseNavigation();

  // Filter out any unpublished or draft phases
  const validPhases = phases.filter(
    (p) => p.title && p.title.trim().length > 0 && p.status !== 'draft'
  );

  // Derive active items from current route URL
  // Format: /courses/[courseSlug]/[phaseSlug]/[topicSlug]/[subtopicSlug]
  const coursePrefix = `/courses/${courseSlug}`;
  const isOverview = pathname === coursePrefix || pathname === `${coursePrefix}/`;
  const isCertificate = pathname === `${coursePrefix}/certificate`;
  const isFinalAssessment = pathname === `${coursePrefix}/final-assessment`;

  let routePhaseSlug = propActivePhase || '';
  let routeTopicSlug = propActiveTopic || '';
  let routeSubtopicSlug = propActiveSubtopic || '';

  if (!routePhaseSlug && pathname.startsWith(coursePrefix) && !isOverview && !isCertificate) {
    const remainder = pathname.slice(coursePrefix.length).replace(/^\//, '');
    const segments = remainder.split('/').filter(Boolean);
    if (segments[0]) routePhaseSlug = segments[0];
    if (segments[1]) routeTopicSlug = segments[1];
    if (segments[2]) routeSubtopicSlug = segments[2];
  }

  // Fallback local expanded state if used without provider
  const [localExpandedPhases, setLocalExpandedPhases] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const defaultPhase = routePhaseSlug || validPhases[0]?.slug;
    if (defaultPhase) {
      initial[defaultPhase] = true;
    }
    return initial;
  });

  const [localExpandedTopics, setLocalExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (routeTopicSlug) {
      initial[routeTopicSlug] = true;
    }
    return initial;
  });

  // Keep expanded items in sync with route navigation
  useEffect(() => {
    if (routePhaseSlug) {
      setLocalExpandedPhases((prev) => ({
        ...prev,
        [routePhaseSlug]: true,
      }));
    }
    if (routeTopicSlug) {
      setLocalExpandedTopics((prev) => ({
        ...prev,
        [routeTopicSlug]: true,
      }));
    }
    setMobileOpen(false);
  }, [routePhaseSlug, routeTopicSlug, routeSubtopicSlug]);

  const handleTogglePhase = (phaseSlug: string) => {
    togglePhaseExpand(phaseSlug);
    selectPhase(phaseSlug);
    setLocalExpandedPhases((prev) => ({
      ...prev,
      [phaseSlug]: !prev[phaseSlug],
    }));
    if (!isOverview) {
      router.push(`/courses/${courseSlug}?phase=${phaseSlug}`);
    }
  };

  const handleToggleTopic = (phaseSlug: string, topicSlug: string) => {
    toggleTopicExpand(topicSlug);
    selectTopic(phaseSlug, topicSlug);
    setLocalExpandedTopics((prev) => ({
      ...prev,
      [topicSlug]: !prev[topicSlug],
    }));
    if (!isOverview) {
      router.push(`/courses/${courseSlug}?phase=${phaseSlug}&topic=${topicSlug}`);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--paper)]">
      {/* 1. Header: Back link & Course Title */}
      <div className="p-4 sm:p-5 border-b border-[var(--hairline)] bg-[var(--paper-warm)] space-y-2.5">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--slate)] hover:text-[var(--evergreen)] transition-colors group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>All Courses</span>
        </Link>

        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--evergreen)] block mb-1">
            Course Curriculum
          </span>
          <Link
            href={`/courses/${courseSlug}`}
            className={`font-display font-bold text-base sm:text-lg leading-snug block transition-colors ${
              isOverview ? 'text-[var(--evergreen)] font-extrabold' : 'text-[var(--ink)] hover:text-[var(--evergreen)]'
            }`}
          >
            {courseTitle}
          </Link>
        </div>
      </div>

      {/* 2. Navigation Tree */}
      <nav
        className="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar"
        aria-label="Course curriculum sidebar"
      >
        {/* PHASES SECTION */}
        <div className="space-y-2">
          <div className="px-2 flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--evergreen)]" />
              <span>Phases</span>
            </div>
            <span className="text-[9px] opacity-70">{validPhases.length} Phases</span>
          </div>

          {validPhases.length === 0 ? (
            <div className="p-3 text-center text-xs text-[var(--slate)] font-mono">
              No phases configured yet.
            </div>
          ) : (
            <div className="space-y-2">
              {validPhases.map((phase, pIdx) => {
                const isPhaseExpanded =
                  contextExpandedPhases[phase.slug] !== undefined
                    ? !!contextExpandedPhases[phase.slug]
                    : !!localExpandedPhases[phase.slug];
                const isCurrentPhase =
                  isPhaseActive(phase.slug) || (routePhaseSlug ? routePhaseSlug === phase.slug : false);
                const isPhasePassed = completedPhases.includes(phase.slug) || completedPhases.includes(phase.id);
                const validTopics = (phase.topics || []).filter(
                  (t) => t.title && t.title.trim().length > 0 && t.status !== 'draft'
                );

                return (
                  <div
                    key={phase.id || phase.slug}
                    className={`rounded-control border transition-all overflow-hidden ${
                      isCurrentPhase
                        ? 'border-2 border-[var(--evergreen)] bg-[var(--mint)]/20 shadow-xs ring-1 ring-[var(--evergreen)]/30'
                        : 'border-[var(--hairline)] bg-[var(--daylight)]/40 hover:border-[var(--evergreen)]/40'
                    }`}
                  >
                    {/* PHASE HEADER BUTTON (Clicking toggles topic expansion & highlights active phase) */}
                    <div className="flex items-center justify-between bg-[var(--paper-warm)]">
                      <button
                        type="button"
                        onClick={() => handleTogglePhase(phase.slug)}
                        className={`w-full text-left p-3 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isCurrentPhase ? 'bg-[var(--mint)]/40' : 'hover:bg-[var(--daylight)]'
                        }`}
                        aria-expanded={isPhaseExpanded}
                        aria-current={isCurrentPhase ? 'true' : 'false'}
                      >
                        <div className="space-y-0.5 min-w-0 pr-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                                isCurrentPhase ? 'text-[var(--evergreen)]' : 'text-[var(--slate)]'
                              }`}
                            >
                              Phase {pIdx + 1}
                            </span>
                            {isPhasePassed && (
                              <CheckCircle2 className="w-3 h-3 text-[var(--evergreen)] shrink-0" />
                            )}
                          </div>
                          <h4
                            className={`font-display text-xs sm:text-sm font-bold tracking-tight leading-snug truncate ${
                              isCurrentPhase ? 'text-[var(--evergreen)] font-extrabold' : 'text-[var(--ink)]'
                            }`}
                          >
                            {phase.title}
                          </h4>
                        </div>

                        <div className="shrink-0 text-[var(--slate)] p-1">
                          {isPhaseExpanded ? (
                            <ChevronDown className="w-4 h-4 text-[var(--evergreen)]" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      </button>
                    </div>

                    {/* TOPICS LIST UNDER EXPANDED PHASE */}
                    {isPhaseExpanded && (
                      <div className="p-2 space-y-1.5 bg-[var(--paper)] border-t border-[var(--hairline)]/60">
                        {validTopics.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-[var(--slate)] font-mono">
                            No topics in this phase yet.
                          </div>
                        ) : (
                          validTopics.map((topic, tIdx) => {
                            const isCurrentTopic =
                              isTopicActive(topic.slug, phase.slug) ||
                              (isCurrentPhase && routeTopicSlug === topic.slug);
                            const validSubtopics = (topic.subtopics || []).filter(
                              (st) => st.title && st.title.trim().length > 0 && st.status !== 'draft'
                            );
                            const hasSubtopics = validSubtopics.length > 0;
                            const isTopicExpanded =
                              contextExpandedTopics[topic.slug] !== undefined
                                ? !!contextExpandedTopics[topic.slug]
                                : !!localExpandedTopics[topic.slug];

                            // Case A: Topic has subtopics -> expand/collapse subtopics
                            if (hasSubtopics) {
                              return (
                                <div
                                  key={topic.id || topic.slug}
                                  className={`rounded border overflow-hidden ${
                                    isCurrentTopic
                                      ? 'border-2 border-[var(--evergreen)] bg-[var(--mint)] shadow-xs ring-1 ring-[var(--evergreen)]/30'
                                      : 'border-[var(--hairline)]/70 bg-[var(--daylight)]/30 hover:border-[var(--evergreen)]/40'
                                  }`}
                                >
                                  {/* Topic toggle header */}
                                  <div className="flex items-center justify-between">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleTopic(phase.slug, topic.slug)}
                                      className={`w-full text-left px-2.5 py-2 flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                                        isCurrentTopic
                                          ? 'font-bold text-[var(--evergreen)] bg-[var(--mint)]/60'
                                          : 'font-medium text-[var(--ink)] hover:bg-[var(--paper-warm)]/70'
                                      }`}
                                      aria-expanded={isTopicExpanded}
                                      aria-current={isCurrentTopic ? 'true' : 'false'}
                                    >
                                      <span className="font-display text-xs leading-snug truncate">
                                        {tIdx + 1}. {topic.title}
                                      </span>
                                      <div className="shrink-0 text-[var(--slate)]">
                                        {isTopicExpanded ? (
                                          <ChevronDown className="w-3.5 h-3.5 text-[var(--evergreen)]" />
                                        ) : (
                                          <ChevronRight className="w-3.5 h-3.5" />
                                        )}
                                      </div>
                                    </button>
                                  </div>

                                  {/* SUBTOPICS UNDER TOPIC */}
                                  {isTopicExpanded && (
                                    <div className="border-t border-[var(--hairline)]/40 bg-[var(--paper)] py-1 divide-y divide-[var(--hairline)]/20">
                                      {validSubtopics.map((subtopic) => {
                                        const isCurrentSubtopic =
                                          isCurrentTopic && routeSubtopicSlug === subtopic.slug;
                                        const isCompleted =
                                          completedLessons.includes(subtopic.slug) ||
                                          completedLessons.includes(subtopic.id);

                                        return (
                                          <Link
                                            key={subtopic.id || subtopic.slug}
                                            href={`/courses/${courseSlug}/${phase.slug}/${topic.slug}/${subtopic.slug}`}
                                            onClick={() => selectTopic(phase.slug, topic.slug)}
                                            className={`px-3 py-1.5 flex items-center justify-between text-xs transition-colors ${
                                              isCurrentSubtopic
                                                ? 'bg-[var(--mint)] text-[var(--evergreen)] font-bold border-l-2 border-[var(--evergreen)]'
                                                : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--paper-warm)]/50'
                                            }`}
                                          >
                                            <div className="flex items-center gap-2 truncate pr-2">
                                              <span
                                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                  isCurrentSubtopic
                                                    ? 'bg-[var(--evergreen)] ring-2 ring-[var(--evergreen)]/30'
                                                    : isCompleted
                                                    ? 'bg-[var(--evergreen)]'
                                                    : 'bg-[var(--hairline)]'
                                                }`}
                                              />
                                              <span className="truncate leading-tight">
                                                {subtopic.title}
                                              </span>
                                            </div>
                                            {isCompleted && (
                                              <CheckCircle2 className="w-3 h-3 text-[var(--evergreen)] shrink-0 opacity-80" />
                                            )}
                                          </Link>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            // Case B: Topic has NO subtopics -> direct lesson link!
                            const isCurrentActiveTopic =
                              isCurrentTopic && !routeSubtopicSlug;
                            const isCompleted =
                              completedLessons.includes(topic.slug) ||
                              completedLessons.includes(topic.id);

                            return (
                              <Link
                                key={topic.id || topic.slug}
                                href={`/courses/${courseSlug}/${phase.slug}/${topic.slug}`}
                                onClick={() => selectTopic(phase.slug, topic.slug)}
                                className={`px-2.5 py-2 rounded border flex items-center justify-between text-xs transition-colors ${
                                  isCurrentActiveTopic
                                    ? 'bg-[var(--mint)] text-[var(--evergreen)] font-extrabold border-2 border-[var(--evergreen)] shadow-xs ring-1 ring-[var(--evergreen)]/30'
                                    : 'border-[var(--hairline)]/70 bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-warm)]/60 hover:border-[var(--evergreen)]/40'
                                }`}
                              >
                                <span className="font-display font-medium leading-snug truncate pr-2">
                                  {tIdx + 1}. {topic.title}
                                </span>
                                {isCompleted && (
                                  <CheckCircle2 className="w-3 h-3 text-[var(--evergreen)] shrink-0" />
                                )}
                              </Link>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. GRADE AND ASSESSMENT SECTION (Requirement 1, 4, 5) */}
        <div className="pt-3 border-t border-[var(--hairline)] space-y-2">
          <div className="px-2 flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--slate)]">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[var(--evergreen)]" />
              <span>Grade and Assessment</span>
            </div>
          </div>

          <div className="space-y-1">
            {/* Final Graded Assessment Link */}
            <Link
              href={`/courses/${courseSlug}/final-assessment`}
              className={`w-full text-left px-3 py-2 rounded-control flex items-center justify-between text-xs transition-colors ${
                isFinalAssessment
                  ? 'bg-[var(--mint)] text-[var(--evergreen)] font-bold border border-[var(--evergreen)]/40 shadow-xs'
                  : 'text-[var(--ink)] hover:bg-[var(--paper-warm)] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">Final Graded Assessment</span>
              </div>
              {isCourseCompleted ? (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[var(--mint)] text-[var(--evergreen)]">
                  Passed
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono text-[var(--slate)] bg-[var(--daylight)]">
                  Exam
                </span>
              )}
            </Link>

            {/* Course Certificate Submenu Option Directly Under Grade and Assessment (Requirement 1 & 5) */}
            <Link
              href={`/courses/${courseSlug}/certificate`}
              className={`w-full text-left px-3 py-2 rounded-control flex items-center justify-between text-xs transition-colors pl-6 ${
                isCertificate
                  ? 'bg-[var(--mint)] text-[var(--evergreen)] font-bold border border-[var(--evergreen)]/40 shadow-xs'
                  : 'text-[var(--ink)] hover:bg-[var(--paper-warm)] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Award className="w-3.5 h-3.5 text-[var(--evergreen)] shrink-0" />
                <span className="truncate">Course Certificate</span>
              </div>
              {isCourseCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--evergreen)] shrink-0" />
              ) : (
                <Lock className="w-3 h-3 text-[var(--slate)] shrink-0 opacity-60" />
              )}
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Header Bar */}
      <div className="lg:hidden sticky top-16 z-30 bg-[var(--paper-warm)] border-b border-[var(--hairline)] px-4 py-2.5 flex items-center justify-between shadow-xs">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[var(--ink)] bg-[var(--paper)] border border-[var(--hairline)] px-3 py-1.5 rounded-control shadow-xs cursor-pointer"
        >
          <Menu className="w-4 h-4 text-[var(--evergreen)]" />
          <span>Course Navigation</span>
        </button>

        <span className="text-xs font-mono text-[var(--slate)] truncate max-w-[200px]">
          {courseTitle}
        </span>
      </div>

      {/* Desktop Sidebar (Persistent, sticky, 280-320px responsive width) */}
      <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-20 h-[calc(100vh-5.5rem)] rounded-panel border border-[var(--hairline)] bg-[var(--paper)] shadow-sm overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-xs bg-[var(--paper)] h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            <div className="p-3 border-b border-[var(--hairline)] flex justify-end bg-[var(--paper-warm)]">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-control hover:bg-[var(--paper)] text-[var(--slate)] hover:text-[var(--ink)] cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </div>
        </div>
      )}
    </>
  );
}
