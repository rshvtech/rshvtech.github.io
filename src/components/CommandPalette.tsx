'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, FileText, FlaskConical, ClipboardCheck, ArrowRight, Command, CornerDownLeft } from 'lucide-react';

export interface SearchItem {
  title: string;
  description?: string;
  href: string;
  kind: 'note' | 'practical' | 'page';
  meta?: string;
}

export interface CommandPaletteProps {
  items: SearchItem[];
}

const KIND_META: Record<string, { label: string; className: string }> = {
  note: { label: 'Note', className: 'bg-brand/10 text-brand' },
  practical: { label: 'Practical', className: 'bg-success/10 text-success' },
  page: { label: 'Page', className: 'bg-accent/10 text-accent' },
};

function KindIcon({ kind }: { kind: string }) {
  if (kind === 'practical') return <FlaskConical className="h-4 w-4" />;
  if (kind === 'page') return <ClipboardCheck className="h-4 w-4" />;
  return <FileText className="h-4 w-4" />;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ items }: CommandPaletteProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const openHandler = () => setOpen(true);
    const keyHandler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pynotes:open-search', openHandler);
    window.addEventListener('keydown', keyHandler);
    return () => {
      window.removeEventListener('pynotes:open-search', openHandler);
      window.removeEventListener('keydown', keyHandler);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return [
        ...items.filter((i) => i.kind === 'page').slice(0, 4),
        ...items.filter((i) => i.kind === 'note').slice(0, 6),
      ];
    }
    return items
      .map((item) => {
        const title = item.title.toLowerCase();
        const hay = `${title} ${item.description ?? ''} ${item.meta ?? ''}`.toLowerCase();
        let score = 0;
        if (title.startsWith(needle)) score += 8;
        if (title.includes(needle)) score += 4;
        if (hay.includes(needle)) score += 1;
        return { item, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 14)
      .map((r) => r.item);
  }, [items, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const navigate = useCallback((href: string) => {
    setOpen(false);
    window.location.href = href;
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      navigate(results[active].href);
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search PyNotes">
      <div
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />
      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 shrink-0 text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search notes, practicals, pages…"
            className="h-14 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md border border-line bg-raised px-1.5 py-0.5 font-mono text-[10px] text-muted"
          >
            ESC
          </button>
        </div>

        <div ref={listRef} className="max-h-[56vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <div className="text-sm font-medium text-ink">No results for “{query}”</div>
              <div className="mt-1 text-xs text-muted">Try “functions”, “SQL”, “stack” or “practical”.</div>
            </div>
          ) : (
            <>
              {!query.trim() && (
                <div className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-wider text-faint">
                  Quick links
                </div>
              )}
              {results.map((item, i) => {
                const meta = KIND_META[item.kind] ?? KIND_META.note;
                return (
                  <button
                    key={`${item.kind}-${item.href}`}
                    type="button"
                    data-index={i}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => navigate(item.href)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      active === i ? 'bg-brand/10' : 'hover:bg-raised'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.className}`}
                    >
                      <KindIcon kind={item.kind} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium text-ink">{item.title}</span>
                        <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${meta.className}`}>
                          {meta.label}
                        </span>
                      </span>
                      {(item.meta || item.description) && (
                        <span className="mt-0.5 block truncate text-[11.5px] text-muted">
                          {item.meta ? `${item.meta} · ` : ''}
                          {item.description}
                        </span>
                      )}
                    </span>
                    {active === i && <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand" />}
                  </button>
                );
              })}
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-raised/50 px-4 py-2.5 text-[10.5px] text-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-line bg-surface px-1 font-mono">↑</kbd>
              <kbd className="rounded border border-line bg-surface px-1 font-mono">↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> open
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Command className="h-3 w-3" /> K to toggle
          </span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
