'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { PhaseItem } from './CourseSidebar';

interface CourseNavigationContextType {
  activePhaseSlug: string;
  activeTopicSlug: string;
  activeSubtopicSlug: string;
  expandedPhases: Record<string, boolean>;
  expandedTopics: Record<string, boolean>;
  selectPhase: (phaseSlug: string, defaultTopicSlug?: string) => void;
  selectTopic: (phaseSlug: string, topicSlug: string) => void;
  selectSubtopic: (phaseSlug: string, topicSlug: string, subtopicSlug: string) => void;
  togglePhaseExpand: (phaseSlug: string) => void;
  toggleTopicExpand: (topicSlug: string) => void;
  isPhaseActive: (phaseSlug: string) => boolean;
  isTopicActive: (topicSlug: string, phaseSlug?: string) => boolean;
  isSubtopicActive: (subtopicSlug: string, topicSlug?: string, phaseSlug?: string) => boolean;
}

const CourseNavigationContext = createContext<CourseNavigationContextType | null>(null);

export interface CourseNavigationProviderProps {
  children: React.ReactNode;
  courseSlug: string;
  phases: PhaseItem[];
  initialPhaseSlug?: string;
  initialTopicSlug?: string;
  initialSubtopicSlug?: string;
}

export function CourseNavigationProvider({
  children,
  courseSlug,
  phases = [],
  initialPhaseSlug = '',
  initialTopicSlug = '',
  initialSubtopicSlug = '',
}: CourseNavigationProviderProps) {
  const pathname = usePathname() || '';
  const coursePrefix = `/courses/${courseSlug}`;
  const isOverview = pathname === coursePrefix || pathname === `${coursePrefix}/`;
  const isCertificate = pathname === `${coursePrefix}/certificate`;
  const isFinalAssessment = pathname === `${coursePrefix}/final-assessment`;

  // 1. Derive route-based phase, topic, and subtopic from URL if on an inner page
  let routePhase = initialPhaseSlug;
  let routeTopic = initialTopicSlug;
  let routeSubtopic = initialSubtopicSlug;

  if (pathname.startsWith(coursePrefix) && !isOverview && !isCertificate && !isFinalAssessment) {
    const remainder = pathname.slice(coursePrefix.length).replace(/^\//, '');
    const segments = remainder.split('/').filter(Boolean);
    if (!routePhase && segments[0]) routePhase = segments[0];
    if (!routeTopic && segments[1]) routeTopic = segments[1];
    if (!routeSubtopic && segments[2]) routeSubtopic = segments[2];
  }

  // 2. Active selection states
  // On overview page, default to first available phase if none set
  const firstPhaseSlug = phases[0]?.slug || '';
  const [activePhaseSlug, setActivePhaseSlug] = useState<string>(() => routePhase || firstPhaseSlug);
  const [activeTopicSlug, setActiveTopicSlug] = useState<string>(() => routeTopic || '');
  const [activeSubtopicSlug, setActiveSubtopicSlug] = useState<string>(() => routeSubtopic || '');

  // 3. Expanded states for sidebar accordions
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const defaultPhase = routePhase || firstPhaseSlug;
    if (defaultPhase) {
      initial[defaultPhase] = true;
    }
    return initial;
  });

  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (routeTopic) {
      initial[routeTopic] = true;
    }
    return initial;
  });

  // Keep state in sync with route navigation
  useEffect(() => {
    if (!isOverview && !isCertificate && !isFinalAssessment) {
      if (routePhase) {
        setActivePhaseSlug(routePhase);
        setExpandedPhases((prev) => ({ ...prev, [routePhase]: true }));
      }
      if (routeTopic) {
        setActiveTopicSlug(routeTopic);
        setExpandedTopics((prev) => ({ ...prev, [routeTopic]: true }));
      }
      if (routeSubtopic) {
        setActiveSubtopicSlug(routeSubtopic);
      }
    }
  }, [routePhase, routeTopic, routeSubtopic, isOverview, isCertificate, isFinalAssessment]);

  // Read URL query params on client mount if on overview page
  useEffect(() => {
    if (typeof window !== 'undefined' && isOverview) {
      const params = new URLSearchParams(window.location.search);
      const qPhase = params.get('phase');
      const qTopic = params.get('topic');

      if (qPhase && phases.some((p) => p.slug === qPhase)) {
        setActivePhaseSlug(qPhase);
        setExpandedPhases((prev) => ({ ...prev, [qPhase]: true }));

        if (qTopic) {
          const matchedPhase = phases.find((p) => p.slug === qPhase);
          if (matchedPhase?.topics?.some((t) => t.slug === qTopic)) {
            setActiveTopicSlug(qTopic);
            setExpandedTopics((prev) => ({ ...prev, [qTopic]: true }));
          }
        }
      }
    }
  }, [isOverview, phases]);

  // Select Phase handler: sets single active phase and ensures topic belongs to it
  const selectPhase = useCallback(
    (phaseSlug: string, defaultTopicSlug?: string) => {
      setActivePhaseSlug(phaseSlug);
      setActiveSubtopicSlug('');

      // Expand clicked phase
      setExpandedPhases((prev) => ({
        ...prev,
        [phaseSlug]: true,
      }));

      // Validate topic belongs to this phase
      const targetPhase = phases.find((p) => p.slug === phaseSlug);
      const validTopics = targetPhase?.topics || [];

      if (defaultTopicSlug && validTopics.some((t) => t.slug === defaultTopicSlug)) {
        setActiveTopicSlug(defaultTopicSlug);
        setExpandedTopics((prev) => ({ ...prev, [defaultTopicSlug]: true }));
      } else {
        // If current activeTopic does not belong to this phase, reset or select first topic
        const topicInPhase = validTopics.find((t) => t.slug === activeTopicSlug);
        if (!topicInPhase) {
          setActiveTopicSlug(validTopics[0]?.slug || '');
        }
      }

      // Update URL query parameter silently without triggering a reload
      if (typeof window !== 'undefined' && isOverview) {
        const url = new URL(window.location.href);
        url.searchParams.set('phase', phaseSlug);
        if (defaultTopicSlug) {
          url.searchParams.set('topic', defaultTopicSlug);
        } else {
          url.searchParams.delete('topic');
        }
        window.history.replaceState({}, '', url.toString());
      }
    },
    [phases, activeTopicSlug, isOverview]
  );

  // Select Topic handler: sets active topic and ensures phase is set to topic's parent
  const selectTopic = useCallback(
    (phaseSlug: string, topicSlug: string) => {
      setActivePhaseSlug(phaseSlug);
      setActiveTopicSlug(topicSlug);
      setActiveSubtopicSlug('');

      setExpandedPhases((prev) => ({ ...prev, [phaseSlug]: true }));
      setExpandedTopics((prev) => ({ ...prev, [topicSlug]: true }));

      // Update URL query parameter silently
      if (typeof window !== 'undefined' && isOverview) {
        const url = new URL(window.location.href);
        url.searchParams.set('phase', phaseSlug);
        url.searchParams.set('topic', topicSlug);
        window.history.replaceState({}, '', url.toString());
      }
    },
    [isOverview]
  );

  // Select Subtopic handler: sets active subtopic and ensures parent topic and phase are active
  const selectSubtopic = useCallback(
    (phaseSlug: string, topicSlug: string, subtopicSlug: string) => {
      setActivePhaseSlug(phaseSlug);
      setActiveTopicSlug(topicSlug);
      setActiveSubtopicSlug(subtopicSlug);

      setExpandedPhases((prev) => ({ ...prev, [phaseSlug]: true }));
      setExpandedTopics((prev) => ({ ...prev, [topicSlug]: true }));
    },
    []
  );

  const togglePhaseExpand = useCallback((phaseSlug: string) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseSlug]: !prev[phaseSlug],
    }));
  }, []);

  const toggleTopicExpand = useCallback((topicSlug: string) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicSlug]: !prev[topicSlug],
    }));
  }, []);

  const isPhaseActive = useCallback(
    (phaseSlug: string) => {
      if (routePhase) return routePhase === phaseSlug;
      return activePhaseSlug === phaseSlug;
    },
    [routePhase, activePhaseSlug]
  );

  const isTopicActive = useCallback(
    (topicSlug: string, phaseSlug?: string) => {
      if (routeTopic) {
        if (routePhase && phaseSlug && routePhase !== phaseSlug) return false;
        return routeTopic === topicSlug;
      }
      if (phaseSlug && activePhaseSlug !== phaseSlug) {
        return false;
      }
      return activeTopicSlug === topicSlug;
    },
    [routePhase, routeTopic, activePhaseSlug, activeTopicSlug]
  );

  const isSubtopicActive = useCallback(
    (subtopicSlug: string, topicSlug?: string, phaseSlug?: string) => {
      if (routeSubtopic) {
        if (routeTopic && topicSlug && routeTopic !== topicSlug) return false;
        if (routePhase && phaseSlug && routePhase !== phaseSlug) return false;
        return routeSubtopic === subtopicSlug;
      }
      if (topicSlug && activeTopicSlug !== topicSlug) return false;
      if (phaseSlug && activePhaseSlug !== phaseSlug) return false;
      return activeSubtopicSlug === subtopicSlug;
    },
    [routePhase, routeTopic, routeSubtopic, activePhaseSlug, activeTopicSlug, activeSubtopicSlug]
  );

  const value = useMemo(
    () => ({
      activePhaseSlug,
      activeTopicSlug,
      activeSubtopicSlug,
      expandedPhases,
      expandedTopics,
      selectPhase,
      selectTopic,
      selectSubtopic,
      togglePhaseExpand,
      toggleTopicExpand,
      isPhaseActive,
      isTopicActive,
      isSubtopicActive,
    }),
    [
      activePhaseSlug,
      activeTopicSlug,
      activeSubtopicSlug,
      expandedPhases,
      expandedTopics,
      selectPhase,
      selectTopic,
      selectSubtopic,
      togglePhaseExpand,
      toggleTopicExpand,
      isPhaseActive,
      isTopicActive,
      isSubtopicActive,
    ]
  );

  return (
    <CourseNavigationContext.Provider value={value}>
      {children}
    </CourseNavigationContext.Provider>
  );
}

export function useCourseNavigation() {
  const context = useContext(CourseNavigationContext);
  if (!context) {
    // Return fallback no-op if used outside provider
    return {
      activePhaseSlug: '',
      activeTopicSlug: '',
      activeSubtopicSlug: '',
      expandedPhases: {} as Record<string, boolean>,
      expandedTopics: {} as Record<string, boolean>,
      selectPhase: () => {},
      selectTopic: () => {},
      selectSubtopic: () => {},
      togglePhaseExpand: () => {},
      toggleTopicExpand: () => {},
      isPhaseActive: () => false,
      isTopicActive: () => false,
      isSubtopicActive: () => false,
    };
  }
  return context;
}
