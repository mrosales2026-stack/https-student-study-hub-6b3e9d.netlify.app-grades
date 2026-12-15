import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import { EXAM_QUESTIONS, SUBJECT_FILTERS } from '@/src/data/curriculum';
import { LearningProgress } from '@/src/hooks/useStudyData';
import { useAuth } from '@/src/contexts/AuthContext';

interface ExamPrepViewProps {
  progressMap: Record<string, LearningProgress>;
  onToggleProgress: (
    itemId: string,
    itemType: 'material' | 'question',
    subjectId: string,
    field: 'bookmarked' | 'mastered'
  ) => Promise<void>;
}

export function ExamPrepView({ progressMap, onToggleProgress }: ExamPrepViewProps) {
  const { user, openAuthModal } = useAuth();
  const [subject, setSubject] = useState('all');
  const [difficulty, setDifficulty] = useState<'All' | 'Core' | 'Intermediate' | 'Advanced'>('All');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return EXAM_QUESTIONS.filter((q) => {
      if (subject !== 'all' && q.subjectId !== subject) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [subject, difficulty]);

  const masteredTotal = EXAM_QUESTIONS.filter((q) => progressMap[q.id]?.mastered).length;

  const handleToggle = async (
    qId: string,
    subjectId: string,
    field: 'bookmarked' | 'mastered'
  ) => {
    if (!user) {
      openAuthModal('signup');
      return;
    }
    await onToggleProgress(qId, 'question', subjectId, field);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exam & Interview Prep</h1>
          <p className="text-sm text-slate-600 mt-1">
            High-yield technical and university exam prompts with progressive hints and model
            answers.
          </p>
        </div>
        <div className="text-sm font-medium text-slate-700 tabular-nums">
          Mastered: <span className="font-bold text-slate-900">{masteredTotal}</span> /{' '}
          {EXAM_QUESTIONS.length}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {SUBJECT_FILTERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubject(s.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                subject === s.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {(['All', 'Core', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficulty(level)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                difficulty === level
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const isAnswerOpen = Boolean(revealedAnswers[q.id]);
          const isHintOpen = Boolean(revealedHints[q.id]);
          const prog = progressMap[q.id];
          const isMastered = Boolean(prog?.mastered);
          const isBookmarked = Boolean(prog?.bookmarked);

          return (
            <article
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="font-semibold text-blue-700">{q.subjectLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.difficulty}</span>
                    {isMastered && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-emerald-700">Mastered</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 leading-snug">
                    {q.question}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(q.id, q.subjectId, 'bookmarked')}
                    aria-label="Bookmark question"
                    className={`p-2 rounded-lg border transition-colors ${
                      isBookmarked
                        ? 'bg-blue-50 border-blue-200 text-blue-700'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(q.id, q.subjectId, 'mastered')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      isMastered
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isHintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setRevealedAnswers((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <span>{isAnswerOpen ? 'Hide Model Answer' : 'Reveal Model Answer'}</span>
                  {isAnswerOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {isHintOpen && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
                  <span className="font-semibold">Hint:</span> {q.hint}
                </div>
              )}

              {isAnswerOpen && (
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <p className="text-sm text-slate-700 leading-relaxed">{q.answer}</p>
                  <ul className="space-y-1">
                    {q.keyPoints.map((kp, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-center gap-2">
                        <span className="font-mono text-blue-700">-</span>
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
