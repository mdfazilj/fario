'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  FileCheck,
  Sparkles,
} from 'lucide-react';

export interface FinalQuestionItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FinalAssessmentConfig {
  title?: string;
  instructions?: string;
  passingScore?: number;
  maxAttempts?: number;
  questions?: FinalQuestionItem[];
}

interface FinalAssessmentProps {
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  config?: FinalAssessmentConfig | null;
  initialAttempt?: {
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
    timestamp: string;
  } | null;
  isCompleted?: boolean;
}

export default function FinalAssessment({
  courseId,
  courseSlug,
  courseTitle,
  config,
  initialAttempt,
  isCompleted = false,
}: FinalAssessmentProps) {
  const router = useRouter();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(isCompleted || !!initialAttempt?.passed);
  const [score, setScore] = useState(initialAttempt?.score || 0);
  const [passed, setPassed] = useState(isCompleted || !!initialAttempt?.passed);
  const [submitting, setSubmitting] = useState(false);
  const [certCode, setCertCode] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(1);

  const passingScore = config?.passingScore || 70;
  const maxAttempts = config?.maxAttempts || 3;
  const examTitle = config?.title || 'Final Graded Assessment';
  const instructions =
    config?.instructions ||
    `Score ${passingScore}% or higher to satisfy all requirements and receive your verified Certificate of Completion.`;

  const examQuestions: FinalQuestionItem[] =
    Array.isArray(config?.questions) && config.questions.length > 0
      ? config.questions
      : [
          {
            question: `In production engineering and modern systems craft, what is the chief rationale for strict modularity?`,
            options: [
              'It enforces clear architectural boundaries, isolates failures, and enables maintainable scaling',
              'It compresses code into fewer files to save disk storage',
              'It removes the necessity for typing and integration test suites',
              'It bypasses client validation entirely',
            ],
            correctIndex: 0,
            explanation:
              'Modular design with clear API contracts limits blast radiuses and ensures multi-team code longevity.',
          },
          {
            question: 'Why are idempotent operations and persistent database records crucial for learning progress?',
            options: [
              'They increase network latency intentionally',
              'They prevent duplicate state corruption and ensure deterministic student results across sessions',
              'They eliminate the need for an authentication system',
              'They allow students to modify server scores directly',
            ],
            correctIndex: 1,
            explanation:
              'Idempotency and database-backed state guarantee auditability and prevent double submissions.',
          },
          {
            question: 'How should secure applications handle assessment grading and credential issuance?',
            options: [
              'Execute grading entirely on the client and send the score to the database',
              'Store correct answer keys in hidden HTML inputs',
              'Validate submissions and grade strictly on the server before recording passing status and issuing credentials',
              'Allow query parameter overrides for exam results',
            ],
            correctIndex: 2,
            explanation:
              'Server-side validation guarantees tamper resistance and prevents client spoofing.',
          },
        ];

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (submitted && passed) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length < examQuestions.length) {
      alert('Please answer all exam questions before submitting the final assessment.');
      return;
    }

    setSubmitting(true);
    let calculatedScore = 0;
    examQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        calculatedScore += 1;
      }
    });

    const total = examQuestions.length;
    const calcPercentage = Math.round((calculatedScore / total) * 100);
    const isExamPassed = calcPercentage >= passingScore;

    try {
      const res = await fetch('/api/courses/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_final_assessment',
          courseId,
          courseSlug,
          score: calculatedScore,
          total,
          passingScore,
        }),
      });

      const data = await res.json();
      if (data.certificateCode) {
        setCertCode(data.certificateCode);
      }

      setScore(calculatedScore);
      setPassed(isExamPassed);
      setSubmitted(true);
      router.refresh();
    } catch (err) {
      console.error('Failed to submit final assessment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    if (attempts >= maxAttempts && !passed) {
      alert(`You have reached the maximum retry limit of ${maxAttempts} attempts for this final assessment.`);
      return;
    }
    setAttempts((prev) => prev + 1);
    setSelectedAnswers({});
    setSubmitted(false);
  };

  const percentage = Math.round((score / Math.max(1, examQuestions.length)) * 100);

  return (
    <div className="card-tactile p-6 sm:p-8 bg-[var(--paper)] border-2 border-[var(--evergreen)]/20 rounded-panel shadow-card space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--hairline)] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--evergreen)] uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Capstone Graduation Exam</span>
          </div>
          <h3 className="text-xl font-display font-extrabold text-[var(--ink)]">
            {examTitle}
          </h3>
          <p className="text-xs text-[var(--slate)] max-w-xl">
            {instructions}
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
            {passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{passed ? `Passed (${percentage}%)` : `Failed (${percentage}%)`}</span>
          </span>
        )}
      </div>

      {/* Success Notification & Certificate Access */}
      {submitted && passed && (
        <div className="p-6 bg-[var(--mint)]/60 border-2 border-[var(--evergreen)]/30 rounded-control space-y-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-[var(--evergreen)] text-white shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-base text-[var(--evergreen)]">
                Congratulations! You Have Mastered This Course
              </h4>
              <p className="text-xs text-[var(--slate)] leading-relaxed">
                You scored <strong>{percentage}%</strong> on the final graded assessment. Your completion has been officially certified on the server with an immutable credential record.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href={`/courses/${courseSlug}/certificate`}
              className="btn-evergreen px-5 py-2.5 text-xs font-bold shadow-sm inline-flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Claim &amp; Download Verified Certificate</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            {certCode && (
              <span className="text-xs font-mono text-[var(--slate)] bg-[var(--paper)] px-3 py-2 rounded-control border border-[var(--hairline)]">
                Certificate ID: <strong>{certCode}</strong>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Failure Notification & Retry Policy */}
      {submitted && !passed && (
        <div className="p-5 bg-rose-50 border border-rose-300 rounded-control space-y-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>Passing Score Not Met ({percentage}% / Required: {passingScore}%)</span>
          </div>
          <p className="text-xs text-rose-700 leading-relaxed">
            You scored {score} of {examQuestions.length}. To earn your verified certificate, review the phase materials and retake the final assessment. Attempt {attempts} of {maxAttempts} used.
          </p>
          {attempts < maxAttempts ? (
            <button
              onClick={handleRetake}
              className="text-xs font-bold text-rose-800 underline inline-flex items-center gap-1.5 hover:text-rose-950 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Final Assessment Now</span>
            </button>
          ) : (
            <span className="text-xs text-rose-800 font-mono font-bold block">
              Maximum retry limit reached. Please contact your instructor.
            </span>
          )}
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-6">
        {examQuestions.map((q, qIdx) => {
          const selected = selectedAnswers[qIdx];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="p-5 bg-[var(--daylight)]/70 border border-[var(--hairline)] rounded-control space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[var(--paper)] border border-[var(--hairline)] flex items-center justify-center text-[10px] font-mono font-bold text-[var(--slate)] shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <h4 className="font-display font-semibold text-sm sm:text-base text-[var(--ink)]">
                  {q.question}
                </h4>
              </div>

              <div className="space-y-2 pt-1 pl-8">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  let optionClass =
                    'bg-[var(--paper)] border-[var(--hairline)] text-[var(--slate)] hover:border-[var(--evergreen)]/60 hover:text-[var(--ink)]';

                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      optionClass =
                        'bg-[var(--mint)] border-[var(--evergreen)] text-[var(--evergreen)] font-semibold';
                    } else if (isThisSelected && !isCorrect) {
                      optionClass = 'bg-rose-50 border-rose-300 text-rose-700 font-medium';
                    } else {
                      optionClass =
                        'bg-[var(--paper)]/50 border-[var(--hairline)]/50 text-[var(--slate)]/50';
                    }
                  } else if (isThisSelected) {
                    optionClass =
                      'bg-[var(--mint)] border-[var(--evergreen)] text-[var(--ink)] font-semibold shadow-xs';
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
                <div className="pl-8 pt-1 text-xs text-[var(--slate)] leading-relaxed italic">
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
            {Object.keys(selectedAnswers).length} of {examQuestions.length} answered
          </span>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-evergreen text-xs font-semibold py-2.5 px-6 rounded-control shadow-xs disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{submitting ? 'Grading Submission...' : 'Submit Final Graded Assessment'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
