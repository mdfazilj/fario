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
    activeSubtopicSlug: contextActiveSubtopic,
    expandedPhases: contextExpandedPhases,
    expandedTopics: contextExpandedTopics,
    selectPhase,
    selectTopic,
    selectSubtopic,
    togglePhaseExpand,
    toggleTopicExpand,
    isPhaseActive,
    isTopicActive,
    isSubtopicActive,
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

  if (pathname.startsWith(coursePrefix) && !isOverview && !isCertificate && !isFinalAssessment) {
    const remainder = pathname.slice(coursePrefix.length).replace(/^\//, '');
    const segments = remainder.split('/').filter(Boolean);
    if (!routePhaseSlug && segments[0]) routePhaseSlug = segments[0];
    if (!routeTopicSlug && segments[1]) routeTopicSlug = segments[1];
    if (!routeSubtopicSlug && segments[2]) routeSubtopicSlug = segments[2];
  }

  // Track user-clicked subtopic for instantaneous active highlight feedback
  const [selectedSubtopic, setSelectedSubtopic] = useState<{
    phaseSlug: string;
    topicSlug: string;
    subtopicSlug: string;
  } | null>(() => {
    if (routeSubtopicSlug && routeTopicSlug && routePhaseSlug) {
      return {
        phaseSlug: routePhaseSlug,
        topicSlug: routeTopicSlug,
        subtopicSlug: routeSubtopicSlug,
      };
    }
    return null;
  });

  // Effective active slugs:
  // Route URL parameters take absolute priority while viewing an active route.
  // Clicked state provides zero-latency updates upon clicking.
  // Context state provides overview and global selection fallback.
  const currentSubtopicSlug =
    routeSubtopicSlug ||
    selectedSubtopic?.subtopicSlug ||
    contextActiveSubtopic ||
    '';

  const currentTopicSlug =
    routeTopicSlug ||
    selectedSubtopic?.topicSlug ||
    contextActiveTopic ||
    '';

  const currentPhaseSlug =
    routePhaseSlug ||
    selectedSubtopic?.phaseSlug ||
    contextActivePhase ||
    (isOverview ? validPhases[0]?.slug : '') ||
    '';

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
    if (routeSubtopicSlug && routeTopicSlug && routePhaseSlug) {
      setSelectedSubtopic({
        phaseSlug: routePhaseSlug,
        topicSlug: routeTopicSlug,
        subtopicSlug: routeSubtopicSlug,
      });
    } else if (routeTopicSlug && routePhaseSlug) {
      setSelectedSubtopic({
        phaseSlug: routePhaseSlug,
        topicSlug: routeTopicSlug,
        subtopicSlug: '',
      });
    }
    setMobileOpen(false);
  }, [routePhaseSlug, routeTopicSlug, routeSubtopicSlug]);

  const handleTogglePhase = (phaseSlug: string) => {
    togglePhaseExpand(phaseSlug);
    setLocalExpandedPhases((prev) => {
      const current =
        prev[phaseSlug] !== undefined
          ? prev[phaseSlug]
          : contextExpandedPhases[phaseSlug] !== undefined
          ? contextExpandedPhases[phaseSlug]
          : phaseSlug === currentPhaseSlug;
      return {
        ...prev,
        [phaseSlug]: !current,
      };
    });
    if (isOverview) {
      selectPhase(phaseSlug);
    }
  };

  const handleToggleTopic = (phaseSlug: string, topicSlug: string) => {
    toggleTopicExpand(topicSlug);
    setLocalExpandedTopics((prev) => {
      const current =
        prev[topicSlug] !== undefined
          ? prev[topicSlug]
          : contextExpandedTopics[topicSlug] !== undefined
          ? contextExpandedTopics[topicSlug]
          : (phaseSlug === currentPhaseSlug && topicSlug === currentTopicSlug);
      return {
        ...prev,
        [topicSlug]: !current,
      };
    });
    if (isOverview) {
      selectTopic(phaseSlug, topicSlug);
    }
  };

  const handleSelectSubtopic = (phaseSlug: string, topicSlug: string, subtopicSlug: string) => {
    setSelectedSubtopic({
      phaseSlug,
      topicSlug,
      subtopicSlug,
    });
    selectSubtopic(phaseSlug, topicSlug, subtopicSlug);
    setLocalExpandedPhases((prev) => ({ ...prev, [phaseSlug]: true }));
    setLocalExpandedTopics((prev) => ({ ...prev, [topicSlug]: true }));
  };

  const handleSelectTopicDirect = (phaseSlug: string, topicSlug: string) => {
    setSelectedSubtopic({
      phaseSlug,
      topicSlug,
      subtopicSlug: '',
    });
    selectTopic(phaseSlug, topicSlug);
    setLocalExpandedPhases((prev) => ({ ...prev, [phaseSlug]: true }));
    setLocalExpandedTopics((prev) => ({ ...prev, [topicSlug]: true }));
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
                const isCurrentPhase = phase.slug === currentPhaseSlug;
                const isPhaseExpanded =
                  localExpandedPhases[phase.slug] !== undefined
                    ? !!localExpandedPhases[phase.slug]
                    : contextExpandedPhases[phase.slug] !== undefined
                    ? !!contextExpandedPhases[phase.slug]
                    : isCurrentPhase;
                const isPhasePassed = completedPhases.includes(phase.slug) || completedPhases.includes(phase.id);
                const validTopics = (phase.topics || []).filter(
                  (t) => t.title && t.title.trim().length > 0 && t.status !== 'draft'
                );

                return (
                  <div
                    key={phase.id || phase.slug}
                    className={`rounded-control border transition-all overflow-hidden ${
                      isCurrentPhase
                        ? 'border-2 border-[var(--evergreen)] bg-[var(--paper)] shadow-xs ring-1 ring-[var(--evergreen)]/30'
                        : 'border-[var(--hairline)] bg-[var(--daylight)]/40 hover:border-[var(--evergreen)]/40'
                    }`}
                  >
                    {/* PHASE HEADER BUTTON (Clicking toggles topic expansion & highlights active phase) */}
                    <div className={`flex items-center justify-between ${isCurrentPhase ? 'bg-[var(--evergreen)]' : 'bg-[var(--paper-warm)]'}`}>
                      <button
                        type="button"
                        onClick={() => handleTogglePhase(phase.slug)}
                        className={`w-full text-left p-3 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isCurrentPhase ? 'bg-[var(--evergreen)] text-white shadow-xs' : 'hover:bg-[var(--daylight)] text-[var(--ink)]'
                        }`}
                        aria-expanded={isPhaseExpanded}
                        aria-current={isCurrentPhase ? 'true' : 'false'}
                      >
                        <div className="space-y-0.5 min-w-0 pr-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                                isCurrentPhase ? 'text-white/90 font-extrabold' : 'text-[var(--slate)]'
                              }`}
                            >
                              Phase {pIdx + 1}
                            </span>
                            {isPhasePassed && (
                              <CheckCircle2 className={`w-3 h-3 shrink-0 ${isCurrentPhase ? 'text-white' : 'text-[var(--evergreen)]'}`} />
                            )}
                          </div>
                          <h4
                            className={`font-display text-xs sm:text-sm font-bold tracking-tight leading-snug truncate ${
                              isCurrentPhase ? 'text-white font-extrabold' : 'text-[var(--ink)]'
                            }`}
                          >
                            {phase.title}
                          </h4>
                        </div>

                        <div className={`shrink-0 p-1 ${isCurrentPhase ? 'text-white' : 'text-[var(--slate)]'}`}>
                          {isPhaseExpanded ? (
                            <ChevronDown className={`w-4 h-4 ${isCurrentPhase ? 'text-white' : 'text-[var(--evergreen)]'}`} />
                          ) : (
                            <ChevronRight className={`w-4 h-4 ${isCurrentPhase ? 'text-white' : ''}`} />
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
                            const isCurrentTopic = isCurrentPhase && topic.slug === currentTopicSlug;
                            const validSubtopics = (topic.subtopics || []).filter(
                              (st) => st.title && st.title.trim().length > 0 && st.status !== 'draft'
                            );
                            const hasSubtopics = validSubtopics.length > 0;
                            const isTopicExpanded =
                              localExpandedTopics[topic.slug] !== undefined
                                ? !!localExpandedTopics[topic.slug]
                                : contextExpandedTopics[topic.slug] !== undefined
                                ? !!contextExpandedTopics[topic.slug]
                                : isCurrentTopic;

                            // Case A: Topic has subtopics -> expand/collapse subtopics
                            if (hasSubtopics) {
                              return (
                                <div
                                  key={topic.id || topic.slug}
                                  className={`rounded border overflow-hidden transition-all ${
                                    isCurrentTopic
                                      ? 'border border-[var(--evergreen)] shadow-xs'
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
                                          ? 'bg-[var(--evergreen)] text-white font-bold shadow-xs'
                                          : 'font-medium text-[var(--ink)] hover:bg-[var(--paper-warm)]/70'
                                      }`}
                                      aria-expanded={isTopicExpanded}
                                      aria-current={isCurrentTopic ? 'true' : 'false'}
                                    >
                                      <span className={`font-display text-xs leading-snug truncate ${isCurrentTopic ? 'text-white font-bold' : ''}`}>
                                        {tIdx + 1}. {topic.title}
                                      </span>
                                      <div className={`shrink-0 ${isCurrentTopic ? 'text-white' : 'text-[var(--slate)]'}`}>
                                        {isTopicExpanded ? (
                                          <ChevronDown className={`w-3.5 h-3.5 ${isCurrentTopic ? 'text-white' : 'text-[var(--evergreen)]'}`} />
                                        ) : (
                                          <ChevronRight className={`w-3.5 h-3.5 ${isCurrentTopic ? 'text-white' : ''}`} />
                                        )}
                                      </div>
                                    </button>
                                  </div>

                                  {/* SUBTOPICS UNDER TOPIC */}
                                  {isTopicExpanded && (
                                    <div className="border-t border-[var(--hairline)]/40 bg-[var(--paper)] py-1 divide-y divide-[var(--hairline)]/20">
                                      {validSubtopics.map((subtopic) => {
                                        const isCurrentSubtopic =
                                          isCurrentTopic && subtopic.slug === currentSubtopicSlug;
                                        const isCompleted =
                                          completedLessons.includes(subtopic.slug) ||
                                          completedLessons.includes(subtopic.id);

                                        return (
                                          <Link
                                            key={subtopic.id || subtopic.slug}
                                            href={`/courses/${courseSlug}/${phase.slug}/${topic.slug}/${subtopic.slug}`}
                                            onClick={() => handleSelectSubtopic(phase.slug, topic.slug, subtopic.slug)}
                                            className={`px-3 py-1.5 flex items-center justify-between text-xs transition-colors ${
                                              isCurrentSubtopic
                                                ? 'bg-[var(--evergreen)] text-white font-bold shadow-xs'
                                                : 'text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--paper-warm)]/50'
                                            }`}
                                            aria-current={isCurrentSubtopic ? 'true' : 'false'}
                                          >
                                            <div className="flex items-center gap-2 truncate pr-2">
                                              <span
                                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                                  isCurrentSubtopic
                                                    ? 'bg-white ring-2 ring-white/40'
                                                    : isCompleted
                                                    ? 'bg-[var(--evergreen)]'
                                                    : 'bg-[var(--hairline)]'
                                                }`}
                                              />
                                              <span className={`truncate leading-tight ${isCurrentSubtopic ? 'text-white font-bold' : ''}`}>
                                                {subtopic.title}
                                              </span>
                                            </div>
                                            {isCompleted && (
                                              <CheckCircle2 className={`w-3 h-3 shrink-0 ${isCurrentSubtopic ? 'text-white' : 'text-[var(--evergreen)]'} opacity-90`} />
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
                              isCurrentTopic && !currentSubtopicSlug;
                            const isCompleted =
                              completedLessons.includes(topic.slug) ||
                              completedLessons.includes(topic.id);

                            return (
                              <Link
                                key={topic.id || topic.slug}
                                href={`/courses/${courseSlug}/${phase.slug}/${topic.slug}`}
                                onClick={() => handleSelectTopicDirect(phase.slug, topic.slug)}
                                className={`px-2.5 py-2 rounded border flex items-center justify-between text-xs transition-colors ${
                                  isCurrentActiveTopic
                                    ? 'bg-[var(--evergreen)] text-white font-bold border border-[var(--evergreen)] shadow-xs'
                                    : 'border-[var(--hairline)]/70 bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-warm)]/60 hover:border-[var(--evergreen)]/40'
                                }`}
                                aria-current={isCurrentActiveTopic ? 'true' : 'false'}
                              >
                                <span className={`font-display font-medium leading-snug truncate pr-2 ${isCurrentActiveTopic ? 'text-white font-bold' : ''}`}>
                                  {tIdx + 1}. {topic.title}
                                </span>
                                {isCompleted && (
                                  <CheckCircle2 className={`w-3 h-3 shrink-0 ${isCurrentActiveTopic ? 'text-white' : 'text-[var(--evergreen)]'}`} />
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
