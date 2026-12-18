'use client';

import { useEffect, useState } from 'react';
import { Eye, EyeOff, Bookmark, BookmarkCheck, CheckCircle2, Lightbulb, Tag } from 'lucide-react';

export interface PyqItem {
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
  explanation?: string;
  commonMistake?: string;
}

export interface PyqCardProps {
  item: PyqItem;
  hideAnswers?: boolean;
  onTrack?: (id: string) => void;
}

const BOOKMARK_KEY = 'pynotes:pyq-bookmarks';

const DIFFICULTY: Record<string, string> = {
  easy: 'border-success/30 bg-success/10 text-success',
  medium: 'border-accent/30 bg-accent/10 text-accent',
  hard: 'border-danger/30 bg-danger/10 text-danger',
};

const TYPE_LABEL: Record<string, string> = {
  output: 'Predict output',
  error: 'Find error',
  'write-code': 'Write code',
  sql: 'SQL',
  short: 'Short answer',
  long: 'Long answer',
};

function readBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const PyqCard: React.FC<PyqCardProps> = ({
  item,
  hideAnswers = false,
  onTrack,
}: PyqCardProps) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    setBookmarked(readBookmarks().includes(item.id));
  }, [item.id]);

  const toggleBookmark = () => {
    setBookmarked((prev) => {
      const next = !prev;
      const current = new Set(readBookmarks());
      if (next) current.add(item.id);
      else current.delete(item.id);
      try {
        localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...current]));
      } catch {
        /* ignore */
      }
      onTrack?.(item.id);
      return next;
    });
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft transition hover:border-brand/30 hover:shadow-lift">
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
            DIFFICULTY[item.difficulty] ?? 'border-line bg-raised text-muted'
          }`}
        >
          {item.difficulty}
        </span>
        <span className="rounded-full border border-line bg-raised px-2 py-0.5 text-[10px] font-medium text-muted">
          {item.marks} mark{item.marks !== 1 ? 's' : ''}
        </span>
        <span className="rounded-full border border-line bg-raised px-2 py-0.5 text-[10px] font-medium text-muted">
          {TYPE_LABEL[item.questionType] ?? item.questionType}
        </span>
        <span className="ml-auto flex items-center gap-1 text-[10px] font-medium text-faint">
          <Tag className="h-3 w-3" />
          {item.year} · Class {item.class}
        </span>
      </div>

      <div className="mb-1 text-[11px] font-medium uppercase tracking-wide text-brand">
        {item.unit} · {item.topic}
      </div>

      <div className="mb-3 text-[13.5px] font-medium leading-relaxed text-ink">
        {item.question}
      </div>

      {item.options && item.options.length > 0 && (
        <ul className="mb-3 space-y-1 text-xs text-muted">
          {item.options.map((opt, i) => (
            <li key={i} className="rounded-lg border border-line bg-bg/60 px-3 py-1.5">
              {opt}
            </li>
          ))}
        </ul>
      )}

      {item.code && (
        <pre className="mb-3 overflow-x-auto rounded-xl border border-white/5 bg-[#0b1020] p-3 font-mono text-[11.5px] leading-relaxed text-slate-200">
          <code>{item.code}</code>
        </pre>
      )}

      <div className="mt-auto flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setShowAnswer((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
        >
          {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showAnswer ? 'Hide answer' : 'Show answer'}
        </button>
        <button
          type="button"
          onClick={toggleBookmark}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            bookmarked
              ? 'border-accent/30 bg-accent/10 text-accent'
              : 'border-line bg-surface text-muted hover:bg-raised hover:text-ink'
          }`}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
        >
          {bookmarked ? (
            <BookmarkCheck className="h-3.5 w-3.5" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
          {bookmarked ? 'Saved' : 'Save'}
        </button>
      </div>

      {showAnswer && !hideAnswers && (
        <div className="mt-4 rounded-xl border border-line bg-raised/50 p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-success">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Answer
          </div>
          <pre className="mb-2.5 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-ink">
            {item.answer}
          </pre>
          {item.explanation && (
            <p className="text-xs leading-relaxed text-muted">{item.explanation}</p>
          )}
          {item.commonMistake && (
            <div className="mt-2.5 flex gap-2 rounded-lg border border-accent/25 bg-accent/[0.08] px-2.5 py-2 text-[11.5px] leading-relaxed text-muted">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <span>
                <span className="font-semibold text-ink">Common mistake: </span>
                {item.commonMistake}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
