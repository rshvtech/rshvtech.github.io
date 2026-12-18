'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, RotateCcw, SlidersHorizontal, BookOpen, Bookmark } from 'lucide-react';
import { PyqCard, type PyqItem } from './PyqCard';

export interface PyqExplorerProps {
  questions: PyqItem[];
}

const BOOKMARK_KEY = 'pynotes:pyq-bookmarks';

export const PyqExplorer: React.FC<PyqExplorerProps> = ({ questions }: PyqExplorerProps) => {
  const [search, setSearch] = useState('');
  const [cls, setCls] = useState<'all' | '11' | '12'>('all');
  const [unit, setUnit] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [type, setType] = useState('all');
  const [marks, setMarks] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    refreshSaved();
  }, []);

  const units = useMemo(() => {
    const filtered = cls === 'all' ? questions : questions.filter((q) => String(q.class) === cls);
    return [...new Set(filtered.map((q) => q.unit))].sort();
  }, [questions, cls]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return questions
      .filter((q) => {
        if (cls !== 'all' && String(q.class) !== cls) return false;
        if (unit !== 'all' && q.unit !== unit) return false;
        if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
        if (type !== 'all' && q.questionType !== type) return false;
        if (marks !== 'all' && String(q.marks) !== marks) return false;
        if (savedOnly && !savedIds.includes(q.id)) return false;
        if (needle) {
          const hay = `${q.question} ${q.topic} ${q.unit} ${q.code ?? ''} ${q.answer}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      })
      .sort((a, b) => b.year - a.year || a.class - b.class || a.marks - b.marks);
  }, [questions, search, cls, unit, difficulty, type, marks, savedOnly, savedIds]);

  const reset = () => {
    setSearch('');
    setCls('all');
    setUnit('all');
    setDifficulty('all');
    setType('all');
    setMarks('all');
    setSavedOnly(false);
  };

  const refreshSaved = () => {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      setSavedIds(raw ? JSON.parse(raw) : []);
    } catch {
      /* ignore */
    }
  };

  const activeFilters =
    (cls !== 'all' ? 1 : 0) +
    (unit !== 'all' ? 1 : 0) +
    (difficulty !== 'all' ? 1 : 0) +
    (type !== 'all' ? 1 : 0) +
    (marks !== 'all' ? 1 : 0) +
    (savedOnly ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const selectCls =
    'h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted outline-none transition hover:bg-raised focus:border-brand focus:ring-2 focus:ring-brand/15';

  return (
    <div>
      <div className="mb-6 rounded-2xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions, topics, code…"
              className="h-9 w-full rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex rounded-lg border border-line bg-bg p-0.5">
              {(['all', '11', '12'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCls(c);
                    setUnit('all');
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    cls === c ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {c === 'all' ? 'All classes' : `Class ${c}`}
                </button>
              ))}
            </div>

            <select value={unit} onChange={(e) => setUnit(e.target.value)} className={selectCls} aria-label="Filter by unit">
              <option value="all">All units</option>
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className={selectCls}
              aria-label="Filter by difficulty"
            >
              <option value="all">Any difficulty</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select value={type} onChange={(e) => setType(e.target.value)} className={selectCls} aria-label="Filter by type">
              <option value="all">All types</option>
              <option value="output">Predict output</option>
              <option value="error">Find error</option>
              <option value="write-code">Write code</option>
              <option value="sql">SQL</option>
              <option value="short">Short answer</option>
              <option value="long">Long answer</option>
            </select>

            <select value={marks} onChange={(e) => setMarks(e.target.value)} className={selectCls} aria-label="Filter by marks">
              <option value="all">Any marks</option>
              <option value="1">1 mark</option>
              <option value="2">2 marks</option>
              <option value="3">3 marks</option>
              <option value="4">4 marks</option>
              <option value="5">5 marks</option>
            </select>

            <button
              type="button"
              onClick={() => setSavedOnly((s) => !s)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
                savedOnly
                  ? 'border-accent/30 bg-accent/10 text-accent'
                  : 'border-line bg-surface text-muted hover:bg-raised hover:text-ink'
              }`}
              title="Show bookmarked only"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Saved
            </button>

            {activeFilters > 0 && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
                title="Clear all filters"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear ({activeFilters})
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-brand" />
          <span>
            Showing <strong className="font-semibold text-ink">{filtered.length}</strong> of{' '}
            {questions.length} board-style questions
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Tap “Show answer” after attempting each question</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-raised text-muted">
            <Search className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-ink">No questions match these filters</div>
          <p className="mt-1 text-xs text-muted">Try clearing a filter or searching for another topic.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((q) => (
            <PyqCard key={q.id} item={q} onTrack={refreshSaved} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PyqExplorer;
