'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle, RotateCcw, ArrowRight } from 'lucide-react';

interface Question {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const REVIEWED_QUESTIONS: Question[] = [
  {
    id: 1,
    topic: 'SQL Fundamentals',
    question: 'What is the primary difference between WHERE and HAVING in SQL?',
    options: [
      'WHERE filters aggregated groups; HAVING filters individual rows.',
      'WHERE filters rows before aggregation; HAVING filters groups after aggregation.',
      'WHERE works only with numeric values; HAVING works only with strings.',
      'WHERE is an ANSI standard; HAVING is specific to SQLite.',
    ],
    correctIndex: 1,
    explanation:
      'The WHERE clause filters individual rows before any GROUP BY operations occur. The HAVING clause applies condition filters to aggregated groups created by GROUP BY.',
  },
  {
    id: 2,
    topic: 'SQL Window Functions',
    question: 'How does DENSE_RANK() differ from RANK() when encountering ties?',
    options: [
      'DENSE_RANK() skips ranks after a tie (e.g. 1, 1, 3); RANK() does not skip (e.g. 1, 1, 2).',
      'DENSE_RANK() does not skip rank values after a tie (e.g. 1, 1, 2); RANK() skips (e.g. 1, 1, 3).',
      'DENSE_RANK() is only available in NoSQL databases.',
      'RANK() requires an aggregate function; DENSE_RANK() cannot use OVER().',
    ],
    correctIndex: 1,
    explanation:
      'RANK() leaves gaps in the ranking sequence when there are duplicate values (e.g., 1, 1, 3). DENSE_RANK() assigns consecutive rank integers without gaps (e.g., 1, 1, 2).',
  },
  {
    id: 3,
    topic: 'Python Systems',
    question: 'What is the key advantage of using a generator expression over a list comprehension in Python?',
    options: [
      'Generators execute multithreaded code automatically.',
      'Generators evaluate lazily on-demand, reducing memory consumption for large datasets.',
      'Generators can only store immutable tuple elements.',
      'Generators are compiled directly into C bytecode.',
    ],
    correctIndex: 1,
    explanation:
      'Generators produce items on demand using the iterator protocol rather than materializing the entire collection in RAM at once, drastically reducing memory usage.',
  },
  {
    id: 4,
    topic: 'Database Indexing',
    question: 'Why is an index on a low-cardinality boolean column (e.g. is_active) often ignored by query planners?',
    options: [
      'B-trees cannot store boolean true/false values.',
      'The query planner deems a sequential table scan faster when a single value matches a large fraction of table rows.',
      'Boolean columns require specialized spatial R-tree indices.',
      'SQLite only supports indexing on primary integer keys.',
    ],
    correctIndex: 1,
    explanation:
      'When an index has low selectivity (high proportion of rows matching a single key), scanning through the index tree plus doing random disk reads to table pages is often slower than a direct sequential table scan.',
  },
];

export default function PracticeQuiz() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentQ = REVIEWED_QUESTIONS[currentIdx];

  const handleSelect = (idx: number) => {
    if (showAnswer) return;
    setSelectedOption(idx);
    setShowAnswer(true);

    if (idx === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < REVIEWED_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setShowAnswer(false);
    } else {
      setCompleted(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setShowAnswer(false);
    setScore(0);
    setCompleted(false);
  };

  return (
    <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 space-y-6 shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--evergreen)]">
            Practice Lab • Self-Assessment
          </span>
        </div>
        <span className="text-xs font-mono text-[var(--slate)] font-semibold">
          {completed
            ? 'Completed'
            : `Question ${currentIdx + 1} of ${REVIEWED_QUESTIONS.length}`}
        </span>
      </div>

      {!completed ? (
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-2.5 py-1 text-[10px] font-mono font-semibold bg-[var(--paper-warm)] border border-[var(--hairline)] text-[var(--evergreen)] rounded-control uppercase tracking-wider">
              {currentQ.topic}
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-[var(--ink)] leading-snug">
              {currentQ.question}
            </h3>
          </div>

          {/* Options */}
          <div className="space-y-2.5" role="radiogroup" aria-label="Question Options">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === currentQ.correctIndex;

              let style = 'bg-[var(--paper)] border-[var(--hairline)] hover:border-[var(--evergreen)] text-[var(--ink)]';
              if (showAnswer) {
                if (isCorrect) {
                  style = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold';
                } else if (isSelected) {
                  style = 'bg-rose-50 border-rose-400 text-rose-950';
                } else {
                  style = 'bg-[var(--paper)] border-[var(--hairline)] opacity-60 text-[var(--slate)]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  disabled={showAnswer}
                  className={`w-full p-4 rounded-control border text-left text-sm transition-all flex items-start gap-3 cursor-pointer ${style}`}
                >
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-xs font-mono shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 leading-relaxed">{option}</span>
                  {showAnswer && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {showAnswer && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Answer Explanation */}
          {showAnswer && (
            <div className="p-4 bg-[var(--paper-warm)] border border-[var(--hairline)] rounded-control space-y-2 animate-in fade-in duration-200">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[var(--evergreen)] uppercase tracking-wider">
                <HelpCircle className="w-4 h-4" />
                <span>Concept Explanation</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
                {currentQ.explanation}
              </p>
            </div>
          )}

          {/* Action Row */}
          {showAnswer && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="btn-evergreen px-6 py-2.5 text-xs font-bold inline-flex items-center gap-2"
              >
                <span>{currentIdx + 1 < REVIEWED_QUESTIONS.length ? 'Next Question' : 'View Summary'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Summary State */
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[var(--mint)] border border-[var(--evergreen)]/20 text-[var(--evergreen)] mx-auto flex items-center justify-center text-2xl font-bold font-display">
            {score}/{REVIEWED_QUESTIONS.length}
          </div>
          <div className="space-y-1">
            <h4 className="font-display font-bold text-xl text-[var(--ink)]">
              Practice Session Complete
            </h4>
            <p className="text-xs text-[var(--slate)] max-w-md mx-auto">
              You answered {score} of {REVIEWED_QUESTIONS.length} questions correctly. All questions directly complement the 300 SQL Interview Questions guide.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary px-6 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Practice Again
          </button>
        </div>
      )}

      {/* Modest disclaimer */}
      <div className="pt-3 border-t border-[var(--hairline)] text-[11px] text-[var(--slate)] font-mono">
        Self-study practice tool. Does not represent external certification or job placement guarantee.
      </div>
    </div>
  );
}
