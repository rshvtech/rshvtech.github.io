'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Copy,
  Database,
  FlaskConical,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Play,
  RotateCcw,
  Search,
  Terminal,
} from 'lucide-react';
import { practicals, type Practical } from '../data/practicals';
import { PyPlayground } from './PyPlayground';
import { SqlPlayground } from './SqlPlayground';

const DONE_KEY = 'pynotes:practicals:done';

const selectCls =
  'h-9 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted outline-none transition hover:bg-raised focus:border-brand focus:ring-2 focus:ring-brand/15';

export const LabWorkbench: React.FC = () => {
  const [search, setSearch] = useState('');
  const [cls, setCls] = useState<'all' | '11' | '12'>('all');
  const [lang, setLang] = useState<'all' | 'python' | 'sql'>('all');
  const [unit, setUnit] = useState('all');
  const [doneOnly, setDoneOnly] = useState(false);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string>(practicals[0]?.id ?? '');
  const [copied, setCopied] = useState(false);
  const [openViva, setOpenViva] = useState<number | null>(0);
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DONE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setDoneIds(parsed.filter((x): x is string => typeof x === 'string'));
      }
    } catch {
      /* ignore corrupt storage */
    }

    const applyHash = () => {
      const hash = decodeURIComponent(window.location.hash.replace(/^#/, ''));
      if (hash && practicals.some((p) => p.id === hash)) {
        setActiveId(hash);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const units = useMemo(() => {
    const pool = practicals.filter((p) => {
      if (cls !== 'all' && String(p.class) !== cls) return false;
      if (lang !== 'all' && p.language !== lang) return false;
      return true;
    });
    return [...new Set(pool.map((p) => p.unit))];
  }, [cls, lang]);

  useEffect(() => {
    if (unit !== 'all' && !units.includes(unit)) setUnit('all');
  }, [unit, units]);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return practicals.filter((p) => {
      if (cls !== 'all' && String(p.class) !== cls) return false;
      if (lang !== 'all' && p.language !== lang) return false;
      if (unit !== 'all' && p.unit !== unit) return false;
      if (doneOnly && !doneIds.includes(p.id)) return false;
      if (needle) {
        const hay = `${p.title} ${p.concept} ${p.aim} ${p.unit} ${p.code} ${p.language}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [search, cls, lang, unit, doneOnly, doneIds]);

  const active: Practical | null = useMemo(() => {
    if (filtered.length === 0) return null;
    return filtered.find((p) => p.id === activeId) ?? filtered[0];
  }, [filtered, activeId]);

  const activeIndex = active ? filtered.findIndex((p) => p.id === active.id) : -1;
  const prev = activeIndex > 0 ? filtered[activeIndex - 1] : null;
  const next = activeIndex >= 0 && activeIndex < filtered.length - 1 ? filtered[activeIndex + 1] : null;

  useEffect(() => {
    setOpenViva(0);
    setCopied(false);
  }, [active?.id]);

  const select = useCallback((id: string, scroll = false) => {
    setActiveId(id);
    try {
      window.history.replaceState(null, '', `#${id}`);
    } catch {
      /* ignore */
    }
    if (scroll && window.matchMedia('(max-width: 1023px)').matches) {
      window.requestAnimationFrame(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, []);

  const toggleDone = (id: string) => {
    setDoneIds((prevIds) => {
      const nextIds = prevIds.includes(id) ? prevIds.filter((x) => x !== id) : [...prevIds, id];
      try {
        localStorage.setItem(DONE_KEY, JSON.stringify(nextIds));
      } catch {
        /* ignore */
      }
      return nextIds;
    });
  };

  const copyLink = async () => {
    if (!active) return;
    try {
      const url = `${window.location.origin}${window.location.pathname}#${active.id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard may be blocked */
    }
  };

  const reset = () => {
    setSearch('');
    setCls('all');
    setLang('all');
    setUnit('all');
    setDoneOnly(false);
  };

  const doneCount = doneIds.filter((id) => practicals.some((p) => p.id === id)).length;
  const donePercent = Math.round((doneCount / Math.max(practicals.length, 1)) * 100);
  const activeFilters =
    (search.trim() ? 1 : 0) +
    (cls !== 'all' ? 1 : 0) +
    (lang !== 'all' ? 1 : 0) +
    (unit !== 'all' ? 1 : 0) +
    (doneOnly ? 1 : 0);

  const isDone = active ? doneIds.includes(active.id) : false;

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-line bg-surface p-4 shadow-soft">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search practicals, concepts or code…"
              aria-label="Search practicals"
              className="h-9 w-full rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-ink placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex rounded-lg border border-line bg-bg p-0.5" role="group" aria-label="Filter by class">
              {(['all', '11', '12'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCls(c);
                    setUnit('all');
                  }}
                  aria-pressed={cls === c}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    cls === c ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {c === 'all' ? 'All classes' : `Class ${c}`}
                </button>
              ))}
            </div>

            <div className="flex rounded-lg border border-line bg-bg p-0.5" role="group" aria-label="Filter by language">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'python', label: 'Python' },
                  { id: 'sql', label: 'SQL' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setLang(l.id);
                    setUnit('all');
                  }}
                  aria-pressed={lang === l.id}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    lang === l.id ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {l.id === 'python' && <Terminal className="h-3 w-3" />}
                  {l.id === 'sql' && <Database className="h-3 w-3" />}
                  {l.label}
                </button>
              ))}
            </div>

            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={selectCls}
              aria-label="Filter by unit"
            >
              <option value="all">All units</option>
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setDoneOnly((s) => !s)}
              aria-pressed={doneOnly}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
                doneOnly
                  ? 'border-success/30 bg-success/10 text-success'
                  : 'border-line bg-surface text-muted hover:bg-raised hover:text-ink'
              }`}
              title="Show completed practicals only"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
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

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5 text-[11.5px] text-muted">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-brand" />
            <span>
              Showing <strong className="font-semibold text-ink">{filtered.length}</strong> of{' '}
              {practicals.length} practicals
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-raised" aria-hidden="true">
              <div
                className="h-full rounded-full bg-success transition-all duration-500"
                style={{ width: `${donePercent}%` }}
              />
            </div>
            <span>
              {doneCount}/{practicals.length} completed
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-raised text-muted">
            <Search className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-ink">No practicals match these filters</div>
          <p className="mt-1 text-xs text-muted">Try clearing a filter or searching for another concept.</p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(280px,350px)_minmax(0,1fr)] lg:items-start">
          {/* List */}
          <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
            <div className="space-y-2">
              {filtered.map((p, index) => {
                const selected = active?.id === p.id;
                const done = doneIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    id={`item-${p.id}`}
                    onClick={() => select(p.id, true)}
                    aria-current={selected ? 'true' : undefined}
                    className={`group flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                      selected
                        ? 'border-brand/45 bg-brand/[0.06] shadow-soft ring-1 ring-brand/20'
                        : 'border-line bg-surface hover:border-brand/25 hover:bg-raised/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10.5px] font-semibold ${
                        done
                          ? 'bg-success/15 text-success'
                          : selected
                            ? 'bg-brand text-white'
                            : 'bg-raised text-muted'
                      }`}
                    >
                      {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[13px] font-semibold ${
                          selected ? 'text-ink' : 'text-ink/90 group-hover:text-ink'
                        }`}
                      >
                        {p.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted">{p.concept}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                            p.language === 'python'
                              ? 'bg-brand/10 text-brand'
                              : 'bg-accent/10 text-accent'
                          }`}
                        >
                          {p.language === 'python' ? (
                            <Terminal className="h-2.5 w-2.5" />
                          ) : (
                            <Database className="h-2.5 w-2.5" />
                          )}
                          {p.language === 'python' ? 'Python' : 'SQL'}
                        </span>
                        <span className="rounded-full bg-raised px-1.5 py-0.5 text-[10px] font-medium text-muted">
                          Class {p.class}
                        </span>
                        <span className="truncate text-[10px] text-faint">{p.unit}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Detail */}
          <div ref={detailRef} className="min-w-0 scroll-mt-24">
            {active && (
              <article
                key={active.id}
                className="overflow-hidden rounded-2xl border border-line bg-surface shadow-soft"
              >
                <div className="border-b border-line px-5 py-5 md:px-7 md:py-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-semibold text-brand">
                        <GraduationCap className="h-3 w-3" />
                        Class {active.class}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          active.language === 'python'
                            ? 'bg-success/10 text-success'
                            : 'bg-accent/10 text-accent'
                        }`}
                      >
                        {active.language === 'python' ? (
                          <Terminal className="h-3 w-3" />
                        ) : (
                          <Database className="h-3 w-3" />
                        )}
                        {active.language === 'python' ? 'Python' : 'SQL'}
                      </span>
                      <span className="soft-chip !px-2.5 !py-1 !text-[11px]">{active.unit}</span>
                    </div>

                    <button
                      type="button"
                      onClick={copyLink}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-medium text-muted transition hover:bg-raised hover:text-ink"
                      title="Copy link to this practical"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-success" /> Link copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy link
                        </>
                      )}
                    </button>
                  </div>

                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-ink md:text-2xl">
                    {active.title}
                  </h2>
                  <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-muted">{active.aim}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-raised px-2.5 py-1.5 text-[11.5px] font-medium text-muted">
                      <Code2 className="h-3.5 w-3.5" />
                      {active.concept}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleDone(active.id)}
                      aria-pressed={isDone}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
                        isDone
                          ? 'border-success/30 bg-success/10 text-success'
                          : 'border-line bg-surface text-muted hover:border-success/30 hover:bg-success/5 hover:text-success'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" /> Mark as done
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-6 px-5 py-5 md:px-7 md:py-6">
                  {/* Playground */}
                  <section aria-label="Runnable code">
                    <div className="mb-2.5 flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand/10 text-brand">
                        <Play className="h-3.5 w-3.5" />
                      </span>
                      <h3 className="text-[13px] font-semibold text-ink">Run it in your browser</h3>
                    </div>
                    {active.language === 'python' ? (
                      <PyPlayground
                        key={active.id}
                        code={active.code}
                        stdin={active.stdin ?? ''}
                        title={active.title}
                        height="h-72 md:h-[26rem]"
                      />
                    ) : (
                      <SqlPlayground
                        key={active.id}
                        query={active.code}
                        title={active.title}
                        height="h-64 md:h-80"
                      />
                    )}
                    {active.language === 'sql' && (
                      <p className="mt-2 text-[11px] text-faint">
                        Preloaded tables: students, teachers, scores. The database resets on refresh.
                      </p>
                    )}
                  </section>

                  {/* Expected output */}
                  <section aria-label="Expected output">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-success/10 text-success">
                          <ListChecks className="h-3.5 w-3.5" />
                        </span>
                        <h3 className="text-[13px] font-semibold text-ink">Expected output</h3>
                      </div>
                      <span className="text-[10.5px] text-faint">Compare with your run</span>
                    </div>
                    <pre className="max-h-80 overflow-auto rounded-xl border border-line bg-[#0b1020] p-4 font-mono text-[12px] leading-relaxed text-slate-200">
                      <code>{active.output}</code>
                    </pre>
                  </section>

                  {/* Explanation */}
                  <section
                    aria-label="Explanation"
                    className="rounded-xl border border-info/20 bg-info/[0.05] p-4"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-info" />
                      <h3 className="text-[13px] font-semibold text-ink">How it works</h3>
                    </div>
                    <p className="text-[13px] leading-relaxed text-muted">{active.explanation}</p>
                  </section>

                  {/* Viva */}
                  {active.viva.length > 0 && (
                    <section aria-label="Viva questions">
                      <div className="mb-2.5 flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/10 text-accent">
                          <FlaskConical className="h-3.5 w-3.5" />
                        </span>
                        <h3 className="text-[13px] font-semibold text-ink">Viva prep</h3>
                        <span className="rounded-full bg-raised px-1.5 py-0.5 text-[10px] font-medium text-muted">
                          {active.viva.length} {active.viva.length === 1 ? 'question' : 'questions'}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {active.viva.map((v, i) => {
                          const open = openViva === i;
                          return (
                            <div
                              key={v.q}
                              className="overflow-hidden rounded-xl border border-line bg-bg"
                            >
                              <button
                                type="button"
                                onClick={() => setOpenViva(open ? null : i)}
                                aria-expanded={open}
                                className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left text-[12.5px] font-semibold text-ink transition hover:bg-raised/60"
                              >
                                <span className="min-w-0">
                                  <span className="mr-1.5 text-faint">Q{i + 1}.</span>
                                  {v.q}
                                </span>
                                <ChevronDown
                                  className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                                    open ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                              {open && (
                                <div className="border-t border-line px-3.5 py-3 text-[12.5px] leading-relaxed text-muted">
                                  {v.a}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </div>

                {/* Prev / Next */}
                <div className="flex items-center justify-between gap-3 border-t border-line bg-bg/50 px-5 py-3.5 md:px-7">
                  <button
                    type="button"
                    disabled={!prev}
                    onClick={() => prev && select(prev.id, true)}
                    className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-muted transition hover:bg-raised hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{prev ? prev.title : 'Previous'}</span>
                  </button>
                  <span className="hidden shrink-0 text-[10.5px] text-faint sm:inline">
                    {activeIndex + 1} / {filtered.length}
                  </span>
                  <button
                    type="button"
                    disabled={!next}
                    onClick={() => next && select(next.id, true)}
                    className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-muted transition hover:bg-raised hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="truncate">{next ? next.title : 'Next'}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                </div>
              </article>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LabWorkbench;
