'use client';

import React from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  Clock,
  Layers,
  FileText,
  ChevronRight,
} from 'lucide-react';
import { PhaseItem } from './CourseSidebar';
import { useCourseNavigation } from './CourseNavigationContext';

interface CourseCurriculumSectionProps {
  courseSlug: string;
  phases: PhaseItem[];
  completedPhases?: string[];
  completedLessons?: string[];
  initialPhaseSlug?: string;
  initialTopicSlug?: string;
}

export default function CourseCurriculumSection({
  courseSlug,
  phases = [],
  completedPhases = [],
  completedLessons = [],
  initialPhaseSlug = '',
  initialTopicSlug = '',
}: CourseCurriculumSectionProps) {
  const {
    activePhaseSlug,
    activeTopicSlug,
    selectPhase,
    selectTopic,
  } = useCourseNavigation();

  // Active phase and topic resolution (prioritizes initial prop/query param, local user click, context, then first phase)
  const [localActivePhase, setLocalActivePhase] = React.useState<string>(
    () => initialPhaseSlug || activePhaseSlug || phases[0]?.slug || ''
  );
  const [localActiveTopic, setLocalActiveTopic] = React.useState<string>(
    () => initialTopicSlug || activeTopicSlug || ''
  );

  React.useEffect(() => {
    if (activePhaseSlug) {
      setLocalActivePhase(activePhaseSlug);
    }
  }, [activePhaseSlug]);

  React.useEffect(() => {
    if (activeTopicSlug) {
      setLocalActiveTopic(activeTopicSlug);
    }
  }, [activeTopicSlug]);

  // Synchronize context on mount if initialPhaseSlug or initialTopicSlug is supplied
  React.useEffect(() => {
    if (initialPhaseSlug && initialPhaseSlug !== activePhaseSlug) {
      selectPhase(initialPhaseSlug, initialTopicSlug);
    }
  }, []);

  const currentPhaseSlug =
    localActivePhase ||
    initialPhaseSlug ||
    activePhaseSlug ||
    phases[0]?.slug ||
    '';
  const currentTopicSlug =
    localActiveTopic ||
    initialTopicSlug ||
    activeTopicSlug ||
    '';

  const isPhaseActive = (phaseSlug: string) => currentPhaseSlug === phaseSlug;
  const isTopicActive = (topicSlug: string, phaseSlug?: string) => {
    if (phaseSlug && currentPhaseSlug !== phaseSlug) return false;
    return currentTopicSlug === topicSlug;
  };

  const handleSelectPhase = (phaseSlug: string) => {
    setLocalActivePhase(phaseSlug);
    selectPhase(phaseSlug);
  };

  const handleSelectTopic = (phaseSlug: string, topicSlug: string) => {
    setLocalActivePhase(phaseSlug);
    setLocalActiveTopic(topicSlug);
    selectTopic(phaseSlug, topicSlug);
  };

  // Helper to determine phase lock status
  const getPhaseLockStatus = (phase: PhaseItem, idx: number) => {
    const isCompleted =
      completedPhases.includes(phase.slug) || completedPhases.includes(phase.id);
    if (isCompleted) return 'completed';

    // Phase 1 is always unlocked
    if (idx === 0) return 'available';

    // Phase N is unlocked only if Phase N-1 is completed
    const prevPhase = phases[idx - 1];
    if (prevPhase) {
      const prevPassed =
        completedPhases.includes(prevPhase.slug) || completedPhases.includes(prevPhase.id);
      return prevPassed ? 'available' : 'locked';
    }

    return 'available';
  };

  return (
    <section className="space-y-6" id="curriculum-milestones" aria-label="Course Curriculum and Milestones">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[var(--hairline)] pb-4">
        <div>
          <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
            Learning Phases
          </span>
          <h2 className="font-display font-bold text-2xl text-[var(--ink)]">
            Course Curriculum &amp; Milestones
          </h2>
        </div>
        <p className="text-xs text-[var(--slate)] font-mono">
          Phases must be unlocked in sequential order via comprehension assessments.
        </p>
      </div>

      {phases.length === 0 ? (
        <div className="p-8 text-center bg-[var(--paper)] border border-[var(--hairline)] rounded-panel space-y-3">
          <BookOpen className="w-8 h-8 text-[var(--slate)] mx-auto opacity-50" />
          <h3 className="font-display font-bold text-base text-[var(--ink)]">
            Curriculum in Editorial Preparation
          </h3>
          <p className="text-xs text-[var(--slate)] max-w-sm mx-auto">
            Phases and topics for this course are currently being published in the CMS.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {phases.map((phase, idx) => {
            const status = getPhaseLockStatus(phase, idx);
            const isLocked = status === 'locked';
            const isCompleted = status === 'completed';
            const isAvailable = status === 'available';

            // Active phase highlighting (Requirement 4)
            const isActive = isPhaseActive(phase.slug);
            const topics = (phase.topics || []).filter(
              (t) => t.title && t.title.trim().length > 0 && t.status !== 'draft'
            );
            const topicsCount = topics.length;
            const phaseUrl = `/courses/${courseSlug}/${phase.slug}`;

            return (
              <div
                key={phase.id || phase.slug}
                onClick={() => handleSelectPhase(phase.slug)}
                className={`p-6 sm:p-7 rounded-panel transition-all cursor-pointer ${
                  isActive
                    ? 'border-2 border-[var(--evergreen)] bg-[var(--mint)]/20 shadow-md ring-1 ring-[var(--evergreen)]/30'
                    : isLocked
                    ? 'border border-[var(--hairline)] bg-[var(--daylight)]/40 opacity-85 hover:border-[var(--slate)]/40'
                    : isCompleted
                    ? 'border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--evergreen)]/50 shadow-card'
                    : 'border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--evergreen)]/60 shadow-card'
                }`}
                role="region"
                aria-label={`Phase ${idx + 1}: ${phase.title}`}
                aria-current={isActive ? 'true' : 'false'}
              >
                {/* Phase Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`text-[11px] font-mono font-bold uppercase tracking-wider ${
                          isActive ? 'text-[var(--evergreen)]' : 'text-[var(--slate)]'
                        }`}
                      >
                        Phase {idx + 1}
                      </span>

                      {/* Active Phase Badge */}
                      {isActive && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[var(--evergreen)] text-white shadow-xs inline-flex items-center gap-1 animate-in fade-in duration-150">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          <span>Active Phase</span>
                        </span>
                      )}

                      {/* Progression Status Badge */}
                      {isCompleted && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/30 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Completed</span>
                        </span>
                      )}
                      {isAvailable && !isCompleted && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-50 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          <span>Available to Study</span>
                        </span>
                      )}
                      {isLocked && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-gray-100 text-[var(--slate)] border border-gray-300 inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </span>
                      )}

                      <span className="text-xs font-mono text-[var(--slate)]">
                        • {topicsCount} {topicsCount === 1 ? 'Topic' : 'Topics'}
                      </span>
                    </div>

                    <h3
                      className={`font-display font-bold text-xl sm:text-2xl transition-colors ${
                        isActive ? 'text-[var(--evergreen)]' : 'text-[var(--ink)]'
                      }`}
                    >
                      {phase.title}
                    </h3>

                    {phase.description && (
                      <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed max-w-2xl">
                        {phase.description}
                      </p>
                    )}

                    {isLocked && (
                      <p className="text-[11px] font-mono text-[var(--slate)] italic pt-1">
                        🔒 Pass the Phase {idx} assessment test to unlock this phase.
                      </p>
                    )}
                  </div>

                  {/* Phase Navigation Action Button */}
                  <div className="shrink-0 pt-1" onClick={(e) => e.stopPropagation()}>
                    {isLocked ? (
                      <div className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono font-semibold text-[var(--slate)] bg-gray-100 border border-gray-200 rounded-control cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Locked</span>
                      </div>
                    ) : (
                      <Link
                        href={phaseUrl}
                        className="btn-evergreen px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 rounded-control shadow-xs"
                      >
                        <span>{isCompleted ? 'Review Phase' : 'Explore Phase'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* TOPIC INFORMATION & ACTIVE TOPIC HIGHLIGHTING (Requirement 3 & 5) */}
                {topics.length > 0 && (
                  <div
                    className={`mt-5 pt-4 border-t space-y-3 ${
                      isActive
                        ? 'border-[var(--evergreen)]/20'
                        : 'border-[var(--hairline)]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[var(--slate)] uppercase text-[10px] tracking-wider">
                        Topics in this Phase
                      </span>
                      <span className="text-[10px] text-[var(--slate)]">
                        Click a topic to activate
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {topics.map((topic, tIdx) => {
                        const isTopicSelected = isTopicActive(topic.slug, phase.slug);
                        const subtopicsCount = topic.subtopics?.length || 0;
                        const hasSubtopics = subtopicsCount > 0;
                        const topicUrl = `/courses/${courseSlug}/${phase.slug}/${topic.slug}`;

                        return (
                          <div
                            key={topic.id || topic.slug}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectTopic(phase.slug, topic.slug);
                            }}
                            className={`p-3.5 rounded-control transition-all cursor-pointer flex flex-col justify-between space-y-2 ${
                              isTopicSelected
                                ? 'border-2 border-[var(--evergreen)] bg-[var(--mint)] shadow-xs ring-1 ring-[var(--evergreen)]/30'
                                : 'border border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--evergreen)]/40 hover:bg-[var(--paper-warm)]/60'
                            }`}
                            role="button"
                            tabIndex={0}
                            aria-label={`Topic ${tIdx + 1}: ${topic.title}`}
                            aria-pressed={isTopicSelected}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-mono">
                                <div className="flex items-center gap-1.5">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isTopicSelected
                                        ? 'bg-[var(--evergreen)] ring-2 ring-[var(--evergreen)]/30'
                                        : 'bg-[var(--hairline)]'
                                    }`}
                                  />
                                  <span
                                    className={`font-semibold uppercase tracking-wider ${
                                      isTopicSelected
                                        ? 'text-[var(--evergreen)] font-bold'
                                        : 'text-[var(--slate)]'
                                    }`}
                                  >
                                    Topic {tIdx + 1}
                                  </span>
                                </div>

                                {isTopicSelected && (
                                  <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-[var(--evergreen)] text-white">
                                    Selected
                                  </span>
                                )}
                              </div>

                              <h4
                                className={`font-display text-sm leading-snug line-clamp-1 ${
                                  isTopicSelected
                                    ? 'text-[var(--evergreen)] font-extrabold'
                                    : 'text-[var(--ink)] font-bold'
                                }`}
                              >
                                {topic.title}
                              </h4>

                              {topic.description && (
                                <p className="text-[11px] text-[var(--slate)] line-clamp-2 leading-relaxed">
                                  {topic.description}
                                </p>
                              )}
                            </div>

                            <div
                              className="pt-2 border-t border-[var(--hairline)]/50 flex items-center justify-between text-[11px] font-mono"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <span className="text-[var(--slate)]">
                                {hasSubtopics ? `${subtopicsCount} Subtopics` : 'Standalone Lesson'}
                              </span>

                              <Link
                                href={topicUrl}
                                className={`inline-flex items-center gap-1 hover:underline font-bold text-xs ${
                                  isTopicSelected
                                    ? 'text-[var(--evergreen)]'
                                    : 'text-[var(--slate)] hover:text-[var(--evergreen)]'
                                }`}
                              >
                                <span>{hasSubtopics ? 'View' : 'Open'}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
