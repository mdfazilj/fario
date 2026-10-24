'use client';

import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, RefreshCw, Sparkles } from 'lucide-react';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface PracticeQuestionsProps {
  questionsJson?: string | null;
}

export default function PracticeQuestions({ questionsJson }: PracticeQuestionsProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<number, boolean>>({});

  if (!questionsJson) return null;

  let questions: QuizQuestion[] = [];
  try {
    if (typeof questionsJson === 'string' && questionsJson.startsWith('[')) {
      questions = JSON.parse(questionsJson);
    } else if (Array.isArray(questionsJson)) {
      questions = questionsJson;
    }
  } catch (e) {
    questions = [];
  }

  if (questions.length === 0) return null;

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (submittedQuestions[qIdx]) return; // locked after check
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleCheckAnswer = (qIdx: number) => {
    if (selectedAnswers[qIdx] === undefined) return;
    setSubmittedQuestions((prev) => ({ ...prev, [qIdx]: true }));
  };

  const handleResetQuestion = (qIdx: number) => {
    setSelectedAnswers((prev) => {
      const next = { ...prev };
      delete next[qIdx];
      return next;
    });
    setSubmittedQuestions((prev) => {
      const next = { ...prev };
      delete next[qIdx];
      return next;
    });
  };

  return (
    <div className="my-10 p-6 sm:p-8 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-panel shadow-card space-y-6">
      <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--evergreen)] uppercase tracking-wider">
        <Sparkles className="w-4 h-4 text-[var(--evergreen)]" />
        <span>Lesson Practice &amp; Knowledge Check</span>
      </div>

      <div className="space-y-8">
        {questions.map((q, qIdx) => {
          const selected = selectedAnswers[qIdx];
          const isSubmitted = submittedQuestions[qIdx];
          const isCorrect = selected === q.correctIndex;

          return (
            <div
              key={qIdx}
              className="p-5 bg-[var(--paper)] rounded-control border border-[var(--hairline)] space-y-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--daylight)] border border-[var(--hairline)] flex items-center justify-center text-[10px] font-mono font-bold text-[var(--slate)] shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <h4 className="font-display font-bold text-base text-[var(--ink)] leading-snug">
                  {q.question}
                </h4>
              </div>

              {/* Options */}
              <div className="space-y-2 pt-1">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selected === optIdx;
                  let optionStyles = 'bg-[var(--daylight)]/60 border-[var(--hairline)] text-[var(--slate)] hover:border-[var(--evergreen)] hover:text-[var(--ink)]';

                  if (isSubmitted) {
                    if (optIdx === q.correctIndex) {
                      optionStyles = 'bg-[var(--mint)] border-[var(--evergreen)] text-[var(--evergreen)] font-bold';
                    } else if (isThisSelected && !isCorrect) {
                      optionStyles = 'bg-rose-50 border-rose-300 text-rose-700 font-medium';
                    } else {
                      optionStyles = 'bg-[var(--daylight)]/30 border-[var(--hairline)]/50 text-[var(--slate)]/60';
                    }
                  } else if (isThisSelected) {
                    optionStyles = 'bg-[var(--mint)]/40 border-[var(--evergreen)] text-[var(--ink)] font-semibold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      className={`w-full text-left p-3 rounded-control border text-xs leading-relaxed transition-all flex items-start gap-2.5 cursor-pointer ${optionStyles}`}
                    >
                      <span className="font-mono text-[10px] font-bold uppercase opacity-60 shrink-0 mt-0.5">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Check Button & Explanation */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--hairline)]">
                {!isSubmitted ? (
                  <button
                    type="button"
                    disabled={selected === undefined}
                    onClick={() => handleCheckAnswer(qIdx)}
                    className="btn-evergreen px-4 py-2 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Check Answer
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--evergreen)] font-mono">
                        <CheckCircle2 className="w-4 h-4 text-[var(--evergreen)]" />
                        <span>Correct! Well done.</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 font-mono">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>Incorrect. Review explanation below.</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleResetQuestion(qIdx)}
                      className="ml-3 text-[11px] font-mono text-[var(--slate)] hover:text-[var(--ink)] inline-flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Retry
                    </button>
                  </div>
                )}
              </div>

              {/* Explanation Reveal */}
              {isSubmitted && q.explanation && (
                <div className="p-3.5 bg-[var(--paper-warm)] rounded-control border border-[var(--hairline)] text-xs text-[var(--slate)] leading-relaxed animate-in fade-in duration-200">
                  <span className="font-mono font-bold text-[10px] uppercase tracking-wider text-[var(--ink)] block mb-1">
                    Explanation:
                  </span>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
