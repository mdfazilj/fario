'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Award, CheckCircle2, XCircle, AlertCircle, RefreshCw, ArrowRight, Lock } from 'lucide-react';

export interface AssessmentQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface PhaseAssessmentProps {
  courseSlug: string;
  phaseSlug: string;
  phaseTitle: string;
  nextPhaseSlug?: string | null;
  nextPhaseTitle?: string | null;
  questions?: AssessmentQuestion[];
  assessmentConfig?: {
    title?: string;
    instructions?: string;
    passingScore?: number;
    maxAttempts?: number;
    questions?: AssessmentQuestion[];
  } | null;
  initialPassed?: boolean;
  initialScore?: number;
  isLessonsCompleted?: boolean;
  lessonsCompletedCount?: number;
  lessonsTotalCount?: number;
}

export default function PhaseAssessment({
  courseSlug,
  phaseSlug,
  phaseTitle,
  nextPhaseSlug,
  nextPhaseTitle,
  questions = [],
  assessmentConfig,
  initialPassed = false,
  initialScore,
  isLessonsCompleted = true,
  lessonsCompletedCount = 0,
  lessonsTotalCount = 0,
}: PhaseAssessmentProps) {
  const router = useRouter();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(initialPassed);
  const [score, setScore] = useState(initialScore || 0);
  const [passed, setPassed] = useState(initialPassed);
  const [submitting, setSubmitting] = useState(false);
  const [attempts, setAttempts] = useState(1);

  const passingScore = assessmentConfig?.passingScore || 70;
  const maxAttempts = assessmentConfig?.maxAttempts || 3;
  const testTitle = assessmentConfig?.title || `${phaseTitle} Knowledge Check`;
  const testInstructions =
    assessmentConfig?.instructions ||
    `Score ${passingScore}% or higher to verify comprehension and unlock the next phase.`;

  // Determine questions: assessmentConfig.questions > questions prop > robust default
  const configQuestions = assessmentConfig?.questions;
  const activeQuestions: AssessmentQuestion[] =
    Array.isArray(configQuestions) && configQuestions.length > 0
      ? configQuestions
      : questions.length > 0
      ? questions
      : [
          {
            question: `Which principle is fundamental to mastering ${phaseTitle}?`,
            options: [
              'Writing modular, well-tested units with clear interfaces',
              'Avoiding documentation and code comments',
              'Skipping variable declarations and typing',
              'Hardcoding all data inputs directly',
            ],
            correctIndex: 0,
            explanation: 'Modular design with clean abstractions and tests ensures maintainability and reliability.',
          },
          {
            question: 'What is the primary benefit of structured error handling in system development?',
            options: [
              'It makes programs run faster by ignoring exceptions',
              'It prevents abrupt crashes and provides predictable recovery paths',
              'It eliminates the need for unit testing',
              'It automatically fixes logic bugs in code',
            ],
            correctIndex: 1,
            explanation: 'Structured error handling catches anomalous states gracefully without halting the application.',
          },
          {
            question: 'When organizing code in large systems, why are namespaces and modules critical?',
            options: [
              'They reduce file sizes on disk',
              'They prevent naming collisions and enforce clear boundaries',
              'They allow variables to be global everywhere',
              'They bypass execution runtime checks',
            ],
            correctIndex: 1,
            explanation: 'Modules isolate scope and prevent conflicting symbols across distinct domains.',
          },
        ];

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submitted && passed) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length < activeQuestions.length) {
      alert('Please answer all questions before submitting the phase assessment.');
      return;
    }

    setSubmitting(true);
    let calculatedScore = 0;
    activeQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        calculatedScore += 1;
      }
    });

    const total = activeQuestions.length;
    const calcPercentage = Math.round((calculatedScore / total) * 100);
    const isPassing = calcPercentage >= passingScore;

    try {
      await fetch('/api/courses/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_phase_assessment',
          courseSlug,
          phaseSlug,
          score: calculatedScore,
          total,
          passingScore,
        }),
      });

      setScore(calculatedScore);
      setPassed(isPassing);
      setSubmitted(true);
      router.refresh();
    } catch (err) {
      console.error('Failed to submit assessment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    if (attempts >= maxAttempts && !passed) {
      alert(`You have reached the maximum of ${maxAttempts} attempts for this assessment. Please review the lessons carefully.`);
      return;
    }
    setAttempts((prev) => prev + 1);
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const percentage = Math.round((score / Math.max(1, activeQuestions.length)) * 100);

  // If lessons are NOT completed yet and phase not yet passed, display locked prerequisite gate
  if (!isLessonsCompleted && !passed) {
    return (
      <div className="mt-12 p-6 sm:p-8 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card space-y-4">
        <div className="flex items-center gap-3 border-b border-[var(--hairline)] pb-4">
          <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-800 block">
              Prerequisite Pending
            </span>
            <h3 className="font-display font-bold text-base text-[var(--ink)]">
              Complete Lessons to Unlock Phase Assessment
            </h3>
          </div>
        </div>

        <p className="text-xs text-[var(--slate)] leading-relaxed">
          Before taking the <strong>{testTitle}</strong>, you must study and complete the learning modules in this phase ({lessonsCompletedCount} of {lessonsTotalCount} completed).
        </p>

        <div className="pt-2">
          <a
            href="#topics-list"
            className="px-4 py-2 rounded-control bg-[var(--paper-warm)] border border-[var(--hairline)] hover:border-[var(--evergreen)] text-xs font-mono font-bold text-[var(--ink)] inline-flex items-center gap-2 transition-colors"
          >
            <span>&uarr; Review Topics and Lessons Above</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12 p-6 sm:p-8 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--evergreen)] uppercase tracking-wider">
            <Award className="w-4 h-4" />
            <span>Phase Assessment &amp; Progression Test</span>
          </div>
          <h3 className="text-lg font-display font-bold text-[var(--ink)]">
            {testTitle}
          </h3>
          <p className="text-xs text-[var(--slate)]">
            {testInstructions}
          </p>
        </div>

        {submitted && (
          <span
            className={`px-3 py-1.5 rounded-control text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
              passed
                ? 'bg-[var(--mint)] text-[var(--evergreen)] border border-[var(--evergreen)]/30'
                : 'bg-rose-50 text-rose-700 border border-rose-300'
            }`}
          >
            {passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            <span>{passed ? `Passed (${percentage}%)` : `Failed (${percentage}%)`}</span>
          </span>
        )}
      </div>

      {submitted && passed && (
        <div className="p-4 bg-[var(--mint)] border border-[var(--evergreen)]/30 rounded-control space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-[var(--evergreen)] font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Congratulations! You have passed the {phaseTitle} Assessment.</span>
          </div>
          <p className="text-xs text-[var(--slate)] leading-relaxed">
            Your comprehension has been verified and recorded. The next phase in this course is now officially unlocked!
          </p>
          {nextPhaseSlug && (
            <div className="pt-1">
              <a
                href={`/courses/${courseSlug}/${nextPhaseSlug}`}
                className="btn-evergreen text-xs font-semibold py-2 px-4 rounded-control inline-flex items-center gap-2"
              >
                <span>Proceed to {nextPhaseTitle || 'Next Phase'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      {submitted && !passed && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-control space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>Passing Score Not Reached ({percentage}%)</span>
          </div>
          <p className="text-xs text-rose-700 leading-relaxed">
            A score of 70% or higher is required to unlock the next phase. Review the topics above and retake the assessment when ready.
          </p>
          <button
            onClick={handleRetake}
            className="text-xs font-bold text-rose-800 underline inline-flex items-center gap-1.5 hover:text-rose-950"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Assessment Now</span>
          </button>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-6">
        {activeQuestions.map((q, qIdx) => {
          const selected = selectedAnswers[qIdx];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="p-4 sm:p-5 bg-[var(--daylight)]/60 border border-[var(--hairline)] rounded-control space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--paper)] border border-[var(--hairline)] flex items-center justify-center text-[10px] font-mono font-bold text-[var(--slate)] shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <h4 className="font-display font-semibold text-sm sm:text-base text-[var(--ink)]">
                  {q.question}
                </h4>
              </div>

              <div className="space-y-2 pt-1 pl-7">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  let optionClass = 'bg-[var(--paper)] border-[var(--hairline)] text-[var(--slate)] hover:border-[var(--evergreen)]/60 hover:text-[var(--ink)]';

                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      optionClass = 'bg-[var(--mint)] border-[var(--evergreen)] text-[var(--evergreen)] font-semibold';
                    } else if (isThisSelected && !isCorrect) {
                      optionClass = 'bg-rose-50 border-rose-300 text-rose-700 font-medium';
                    } else {
                      optionClass = 'bg-[var(--paper)]/50 border-[var(--hairline)]/50 text-[var(--slate)]/50';
                    }
                  } else if (isThisSelected) {
                    optionClass = 'bg-[var(--mint)] border-[var(--evergreen)] text-[var(--ink)] font-semibold shadow-xs';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={submitted && passed}
                      className={`w-full text-left p-3 rounded-control border text-xs sm:text-sm transition-all flex items-center justify-between ${optionClass}`}
                    >
                      <span>{opt}</span>
                      {submitted && optIdx === q.correctIndex && (
                        <CheckCircle2 className="w-4 h-4 text-[var(--evergreen)] shrink-0 ml-2" />
                      )}
                      {submitted && isThisSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0 ml-2" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="pl-7 pt-1 text-xs text-[var(--slate)] leading-relaxed italic">
                  <strong>Explanation:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between">
          <span className="text-xs font-mono text-[var(--slate)]">
            {Object.keys(selectedAnswers).length} of {activeQuestions.length} answered
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-evergreen text-xs font-semibold py-2.5 px-5 rounded-control shadow-xs disabled:opacity-50 inline-flex items-center gap-2"
          >
            <span>{submitting ? 'Verifying Answers...' : 'Submit Phase Assessment'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
