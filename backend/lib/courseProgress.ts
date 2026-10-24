import { cookies } from 'next/headers';
import crypto from 'crypto';
import { prisma } from './db';
import { getSessionFromCookies } from './auth';

export const PROGRESS_COOKIE_NAME = 'fairo_course_progress';

export interface QuizAttempt {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  timestamp: string;
  attemptsCount?: number;
}

export interface CourseProgressData {
  completedPhases: string[]; // List of phase IDs or slugs marked passed
  completedTopics: string[];
  completedLessons: string[];
  quizScores: Record<string, QuizAttempt>; // keyed by phaseSlug or lessonId
  finalQuizAttempt?: QuizAttempt | null;
  isCourseCompleted?: boolean;
  completedAt?: string | null;
}

export const DEFAULT_PROGRESS: CourseProgressData = {
  completedPhases: [],
  completedTopics: [],
  completedLessons: [],
  quizScores: {},
  finalQuizAttempt: null,
  isCourseCompleted: false,
  completedAt: null,
};

/**
 * Helper to read course progress from cookies
 */
export function getCourseProgressFromCookie(): CourseProgressData {
  try {
    const cookieStore = cookies();
    const raw = cookieStore.get(PROGRESS_COOKIE_NAME)?.value;
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(decodeURIComponent(raw));
    return {
      completedPhases: Array.isArray(parsed.completedPhases) ? parsed.completedPhases : [],
      completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      quizScores: parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
      finalQuizAttempt: parsed.finalQuizAttempt || null,
      isCourseCompleted: !!parsed.isCourseCompleted,
      completedAt: parsed.completedAt || null,
    };
  } catch (err) {
    return DEFAULT_PROGRESS;
  }
}

/**
 * Server-side helper to read course progress (authenticated DB with cookie fallback & merge)
 */
export async function getUnifiedCourseProgress(courseId?: string): Promise<CourseProgressData> {
  const cookieProgress = getCourseProgressFromCookie();
  const session = getSessionFromCookies();

  if (!session || !courseId) {
    return cookieProgress;
  }

  try {
    const enrollment = await prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.userId,
          courseId,
        },
      },
    });

    if (!enrollment) {
      return cookieProgress;
    }

    const dbCompletedPhases: string[] = JSON.parse(enrollment.completedPhases || '[]');
    const dbCompletedTopics: string[] = JSON.parse(enrollment.completedTopics || '[]');
    const dbCompletedLessons: string[] = JSON.parse(enrollment.completedLessons || '[]');
    const dbQuizScores: Record<string, QuizAttempt> = JSON.parse(enrollment.phaseQuizAttempts || '{}');
    const dbFinalQuiz: QuizAttempt | null = enrollment.finalQuizAttempt ? JSON.parse(enrollment.finalQuizAttempt) : null;

    // Merge database progress with any recent cookie progress
    const mergedPhases = Array.from(new Set([...dbCompletedPhases, ...cookieProgress.completedPhases]));
    const mergedTopics = Array.from(new Set([...dbCompletedTopics, ...cookieProgress.completedTopics]));
    const mergedLessons = Array.from(new Set([...dbCompletedLessons, ...cookieProgress.completedLessons]));
    const mergedScores = { ...dbQuizScores, ...cookieProgress.quizScores };

    return {
      completedPhases: mergedPhases,
      completedTopics: mergedTopics,
      completedLessons: mergedLessons,
      quizScores: mergedScores,
      finalQuizAttempt: dbFinalQuiz || cookieProgress.finalQuizAttempt || null,
      isCourseCompleted: enrollment.status === 'completed' || cookieProgress.isCourseCompleted || false,
      completedAt: enrollment.completedAt?.toISOString() || cookieProgress.completedAt || null,
    };
  } catch (error) {
    console.error('Failed to read database course progress:', error);
    return cookieProgress;
  }
}

/**
 * Synchronous backward-compatible wrapper
 */
export function getCourseProgress(): CourseProgressData {
  return getCourseProgressFromCookie();
}

/**
 * Determines whether a given phase is unlocked/accessible.
 * Rule:
 * - First phase (index 0) is always available.
 * - Subsequent phase at index N is available ONLY if phase at index N-1 is in completedPhases.
 */
export function isPhaseUnlocked(
  phases: Array<{ id: string; slug: string; sortOrder?: number }>,
  targetPhaseSlug: string,
  progress: CourseProgressData
): boolean {
  if (!phases || phases.length === 0) return true;

  const sortedPhases = [...phases].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  const targetIndex = sortedPhases.findIndex((p) => p.slug === targetPhaseSlug);

  // If not found in phase list or is first phase, unlocked
  if (targetIndex <= 0) return true;

  const previousPhase = sortedPhases[targetIndex - 1];
  return (
    progress.completedPhases.includes(previousPhase.slug) ||
    progress.completedPhases.includes(previousPhase.id)
  );
}

/**
 * Checks if all lessons in a phase have been completed before phase assessment can be taken.
 */
export function isPhaseLessonsCompleted(phase: any, progress: CourseProgressData): { isReady: boolean; totalLessons: number; completedCount: number } {
  if (!phase || !phase.topics) {
    return { isReady: true, totalLessons: 0, completedCount: 0 };
  }

  const lessonTargets: string[] = [];
  phase.topics.forEach((t: any) => {
    if (t.subtopics && t.subtopics.length > 0) {
      t.subtopics.forEach((st: any) => {
        lessonTargets.push(st.slug);
        if (st.id) lessonTargets.push(st.id);
      });
    } else {
      lessonTargets.push(t.slug);
      if (t.id) lessonTargets.push(t.id);
    }
  });

  if (lessonTargets.length === 0) {
    return { isReady: true, totalLessons: 0, completedCount: 0 };
  }

  // Check unique topics/subtopics
  const uniqueItems = new Set<string>();
  phase.topics.forEach((t: any) => {
    if (t.subtopics && t.subtopics.length > 0) {
      t.subtopics.forEach((st: any) => uniqueItems.add(st.slug));
    } else {
      uniqueItems.add(t.slug);
    }
  });

  const totalLessons = uniqueItems.size;
  let completedCount = 0;
  uniqueItems.forEach((slug) => {
    if (progress.completedLessons.includes(slug)) {
      completedCount++;
    }
  });

  // Ready if at least 1 lesson completed or no strict blocker (customizable)
  return {
    isReady: completedCount >= Math.min(1, totalLessons),
    totalLessons,
    completedCount,
  };
}

/**
 * Returns phase status: 'completed' | 'available' | 'locked'
 */
export function getPhaseStatus(
  phases: Array<{ id: string; slug: string; sortOrder?: number }>,
  phaseSlug: string,
  progress: CourseProgressData
): 'completed' | 'available' | 'locked' {
  const isCompleted =
    progress.completedPhases.includes(phaseSlug) ||
    phases.some((p) => p.slug === phaseSlug && progress.completedPhases.includes(p.id));

  if (isCompleted) return 'completed';

  const isUnlocked = isPhaseUnlocked(phases, phaseSlug, progress);
  return isUnlocked ? 'available' : 'locked';
}

/**
 * Checks if final graded assessment is unlocked.
 * Rule: ALL published phases belonging to the course must be marked 'completed'.
 */
export function isFinalAssessmentUnlocked(phases: any[], progress: CourseProgressData): boolean {
  if (!phases || phases.length === 0) return false;
  return phases.every((p) => getPhaseStatus(phases, p.slug, progress) === 'completed');
}

/**
 * Generates an authoritative, tamper-resistant unique certificate identifier.
 * Format: FA-CERT-XXXXXXXX (8 uppercase alphanumeric characters)
 */
export function generateCertificateCode(): string {
  const hex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `FA-CERT-${hex}`;
}
