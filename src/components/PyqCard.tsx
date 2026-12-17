'use client';

import { useState } from 'react';
import { Eye, EyeOff, ChevronRight, Tag } from 'lucide-react';

export interface PyqCardProps {
  item: {
    id: string;
    class: number;
    year: number;
    paperType: string;
    unit: string;
    topic: string;
    marks: number;
    questionType: string;
    difficulty: string;
    question: string;
    code?: string;
    options?: string[];
    answer: string;
    explanation: string;
    commonMistake?: string;
  };
  /** When true, hides the answer/explanation (used in explorer mode). */
  hideAnswers?: boolean;
  /** Callback fired when a user bookmarks/tracks this PYQ. */
  onTrack?: (id: string) => void;
}

export const PyqCard: React.FC<PyqCardProps> = ({
  item,
  hideAnswers = false,
  onTrack,
}: PyqCardProps) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [tracked, setTracked] = useState(false);

  const difficultyColors: Record<string, string> = {
    easy: 'bg-green-900/20 text-green-400 border-green-500/30',
    medium: 'bg-amber-900/20 text-amber-400 border-amber-500/30',
    hard: 'bg-red-900/20 text-red-400 border-red-500/30',
  };

  return (
    <article
      className="rounded-xl border border-slate-700 bg-slate-900/50 p-5 hover:border-slate-600 transition dark:border-slate-700"
    >
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${difficultyColors[item.difficulty] ?? ''}`}>
          {item.difficulty}
        </span>
        <span className="px-2 py-0.5 rounded text-[10px] font-medium border border-slate-700 bg-slate-800 text-slate-400">
          {item.marks} mark{item.marks !== 1 ? 's' : ''}
        </span>
        <span className="px-2 py-0.5 rounded text-[10px] font-medium border border-slate-700 bg-slate-800 text-slate-400">
          {item.questionType}
        </span>
        <Tag className="h-3 w-3 text-slate-500" />
        <span className="text-[10px] text-slate-500">{item.year}</span>
      </div>

      <div className="mb-3 text-sm text-slate-300 leading-relaxed">
        {item.question}
      </div>

      {item.code && (
        <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-300 whitespace-pre-wrap mb-4">
          {item.code}
        </div>
      )}

      {!hideAnswers && (
        <div className="flex items-center gap-2 mb-3">
          <button
            onClick={() => setShowAnswer((s) => !s)}
            className="flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
          >
            {showAnswer ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            <span>{showAnswer ? 'Hide' : 'Show'} answer</span>
          </button>
          <button
            onClick={() => {
              setTracked((t) => {
                const next = !t;
                onTrack?.(item.id);
                return next;
              });
            }}
            className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs transition ${
              tracked
                ? 'bg-yellow-900/40 text-yellow-300 border border-yellow-500/40'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
            }`}
            title={tracked ? 'Untrack question' : 'Track this PYQ'}
          >
            {tracked ? '✓' : <ChevronRight className="h-3 w-3" />}
            <span>{tracked ? 'Tracked' : 'Track'}</span>
          </button>
        </div>
      )}

      {showAnswer && !hideAnswers && (
        <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
          <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-green-400 uppercase tracking-wider">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Answer
            </span>
          </div>
          <div className="font-mono text-xs text-slate-300 whitespace-pre-wrap mb-2">
            {item.answer}
          </div>
          {item.explanation && (
            <div className="text-xs text-slate-500 leading-relaxed">
              {item.explanation}
            </div>
          )}
          {item.commonMistake && (
            <div className="mt-2 rounded-md border border-amber-500/30 bg-amber-900/20 p-2 text-[11px] text-amber-300">
              <span className="font-bold">Common mistake:</span> {item.commonMistake}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
