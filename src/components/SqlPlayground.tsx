'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  RefreshCw,
  Loader2,
  Database,
  AlertCircle,
  Table2,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';

export interface SqlPlaygroundProps {
  /** Initial SQL shown in the editor. */
  query?: string;
  /** Height of the editor in Tailwind classes. */
  height?: string;
  /** Optional title shown in the header. */
  title?: string;
}

type SqlRow = Record<string, unknown>;

const SEED_SQL = `
CREATE TABLE IF NOT EXISTS students (
  roll_no INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  class INTEGER,
  marks INTEGER
);

INSERT OR IGNORE INTO students (roll_no, name, class, marks) VALUES
  (1, 'Aman Sharma', 12, 85),
  (2, 'Priya Verma', 12, 92),
  (3, 'Rohan Mehta', 11, 78),
  (4, 'Sneha Reddy', 12, 88),
  (5, 'Karan Singh', 11, 74);

CREATE TABLE IF NOT EXISTS teachers (
  teacher_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT,
  department TEXT
);

INSERT OR IGNORE INTO teachers (teacher_id, name, subject, department) VALUES
  (101, 'Mr. Raghav', 'Computer Science', 'Science'),
  (102, 'Ms. Anjali', 'Mathematics', 'Science'),
  (103, 'Mrs. Kavita', 'English', 'Humanities');

CREATE TABLE IF NOT EXISTS scores (
  score_id INTEGER PRIMARY KEY,
  roll_no INTEGER,
  subject TEXT,
  score INTEGER,
  FOREIGN KEY (roll_no) REFERENCES students(roll_no)
);

INSERT OR IGNORE INTO scores (score_id, roll_no, subject, score) VALUES
  (1, 1, 'Python', 85),
  (2, 1, 'SQL', 80),
  (3, 2, 'Python', 92),
  (4, 3, 'Python', 78),
  (5, 4, 'SQL', 88);
`;

export const SqlPlayground: React.FC<SqlPlaygroundProps> = ({
  query = 'SELECT * FROM students;',
  height = 'h-52 md:h-60',
  title = 'SQL Playground',
}: SqlPlaygroundProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<any>(null);
  const dbRef = useRef<any>(null);
  const runQueryRef = useRef<() => void>(() => {});

  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [rows, setRows] = useState<SqlRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState<string | null>(null);
  const [showSchema, setShowSchema] = useState(false);

  const initSql = useCallback(async () => {
    setStatus('loading');
    setInitError(null);
    try {
      const { default: initSqlJs } = await import('sql.js');
      const SQL = await initSqlJs({
        locateFile: (file: string) => (file.endsWith('.wasm') ? '/sql-wasm.wasm' : file),
      });
      const db = new SQL.Database();
      db.run(SEED_SQL);
      dbRef.current = db;
      setStatus('ready');
    } catch (err: any) {
      setStatus('idle');
      setInitError(err?.message ?? String(err ?? 'sql.js failed to load'));
    }
  }, []);

  useEffect(() => {
    initSql();
  }, [initSql]);

  const runQuery = useCallback(() => {
    const view = viewRef.current;
    const source = view ? view.state.doc.toString() : query;
    if (!source.trim()) return;

    setError(null);
    setRows([]);
    setColumns([]);
    setMessage(null);
    setElapsed(null);

    const db = dbRef.current;
    if (!db) {
      setError('SQL engine is still loading. Please try again in a moment.');
      return;
    }

    const start = performance.now();
    try {
      const statements = source
        .split(';')
        .map((s: string) => s.trim())
        .filter(Boolean);

      let lastResult: any = null;
      for (const stmt of statements) {
        const result = db.exec(stmt);
        if (result && result.length > 0) lastResult = result;
      }

      setElapsed(((performance.now() - start) / 1000).toFixed(2) + 's');

      if (!lastResult || lastResult.length === 0) {
        setMessage('Statement executed successfully. (No rows returned.)');
        return;
      }

      const final = lastResult[lastResult.length - 1];
      setColumns(final.columns as string[]);
      setRows(
        (final.values as unknown[][]).map((row) =>
          Object.fromEntries(final.columns.map((col: string, i: number) => [col, row[i]])),
        ),
      );
    } catch (err: any) {
      setError(err?.message ?? String(err ?? 'SQL error'));
    }
  }, [query]);

  runQueryRef.current = runQuery;

  const resetDb = useCallback(() => {
    const db = dbRef.current;
    if (!db) return;
    try {
      db.run(
        'DROP TABLE IF EXISTS scores; DROP TABLE IF EXISTS teachers; DROP TABLE IF EXISTS students;',
      );
      db.run(SEED_SQL);
    } catch {
      /* ignore */
    }
    setRows([]);
    setColumns([]);
    setMessage(null);
    setError(null);
  }, []);

  const resetQuery = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: query } });
    setRows([]);
    setColumns([]);
    setMessage(null);
    setError(null);
  }, [query]);

  const copyQuery = useCallback(async () => {
    const view = viewRef.current;
    const text = view ? view.state.doc.toString() : query;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }, [query]);

  useEffect(() => {
    const container = editorRef.current;
    if (!container) return;

    let destroyed = false;
    let view: any = null;

    (async () => {
      const { EditorView, basicSetup } = await import('codemirror');
      const { sql } = await import('@codemirror/lang-sql');
      const { EditorState } = await import('@codemirror/state');
      const { keymap } = await import('@codemirror/view');

      if (destroyed) return;

      const state = EditorState.create({
        doc: query,
        extensions: [
          basicSetup,
          sql(),
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                runQueryRef.current();
                return true;
              },
            },
          ]),
          EditorView.theme(
            {
              '&': { backgroundColor: '#0b1020', color: '#e2e8f0', fontSize: '13.5px' },
              '.cm-content': {
                caretColor: '#60a5fa',
                color: '#e2e8f0',
                fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
                padding: '12px 0',
                lineHeight: '1.65',
              },
              '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#60a5fa' },
              '&.cm-focused': { outline: 'none' },
              '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content .cm-selection': {
                backgroundColor: 'rgba(59, 130, 246, 0.28)',
              },
              '.cm-gutters': {
                backgroundColor: '#0b1020',
                borderRight: '1px solid rgba(148, 163, 184, 0.1)',
                color: '#475569',
              },
              '.cm-activeLineGutter': { backgroundColor: 'rgba(148, 163, 184, 0.07)' },
              '.cm-activeLine': { backgroundColor: 'rgba(148, 163, 184, 0.06)' },
              '.cm-scroller': {
                fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
              },
            },
            { dark: true },
          ),
        ],
      });

      view = new EditorView({ state, parent: container });
      viewRef.current = view;
    })();

    return () => {
      destroyed = true;
      view?.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== query) {
      view.dispatch({ changes: { from: 0, to: current.length, insert: query } });
      setRows([]);
      setColumns([]);
      setError(null);
      setMessage(null);
    }
  }, [query]);

  return (
    <div className="not-prose my-7 overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
            <Database className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span>{title}</span>
              <span className="hidden items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-success sm:inline-flex">
                SQLite Wasm
              </span>
            </div>
            <div className="text-[11px] text-muted">
              Seeded tables: <code className="font-mono">students</code>, <code className="font-mono">teachers</code>, <code className="font-mono">scores</code>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSchema((s) => !s)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              showSchema
                ? 'border-brand/30 bg-brand/10 text-brand'
                : 'border-line bg-surface text-muted hover:bg-raised hover:text-ink'
            }`}
            title="Show table schema"
          >
            <Table2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Schema</span>
          </button>
          <button
            type="button"
            onClick={copyQuery}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
            title="Copy query"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={resetQuery}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
            title="Reset query"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetDb}
            disabled={status !== 'ready'}
            className="inline-flex h-8 items-center rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink disabled:opacity-50"
            title="Reset seed database"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={runQuery}
            disabled={status !== 'ready'}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status !== 'ready' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            Run Query
          </button>
        </div>
      </div>

      {showSchema && (
        <div className="grid gap-2 border-b border-line bg-raised/50 px-4 py-3 text-[11.5px] text-muted sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-surface p-2.5">
            <div className="mb-1 font-mono font-semibold text-ink">students</div>
            <div className="font-mono text-[10.5px]">roll_no · name · class · marks</div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-2.5">
            <div className="mb-1 font-mono font-semibold text-ink">teachers</div>
            <div className="font-mono text-[10.5px]">teacher_id · name · subject · department</div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-2.5">
            <div className="mb-1 font-mono font-semibold text-ink">scores</div>
            <div className="font-mono text-[10.5px]">score_id · roll_no · subject · score</div>
          </div>
        </div>
      )}

      <div className="relative bg-[#0b1020]">
        <div ref={editorRef} className={`${height} overflow-auto`} />
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#0b1020]/80 text-xs text-slate-300 backdrop-blur-sm">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
            <span>Loading SQL engine…</span>
          </div>
        )}
      </div>

      {(error || initError) && (
        <div className="flex items-start gap-2 border-t border-red-500/20 bg-red-500/10 px-4 py-2.5 text-xs text-danger">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="font-mono">{error ?? initError}</span>
        </div>
      )}

      <div className="border-t border-line bg-bg/60">
        <div className="flex items-center justify-between px-4 py-2 text-[11px] text-muted">
          <span>Result</span>
          <span className="font-mono">
            {elapsed && `${elapsed} · `}
            {rows.length} row{rows.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="max-h-80 min-h-[64px] overflow-auto px-4 pb-4">
          {message && <div className="text-xs text-success">{message}</div>}
          {columns.length > 0 && (
            <div className="overflow-auto rounded-lg border border-line">
              <table className="w-full border-collapse text-xs">
                <thead className="bg-raised">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col}
                        className="whitespace-nowrap border-b border-line px-3 py-2 text-left font-mono text-[11px] font-semibold uppercase tracking-wide text-muted"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-line/70 last:border-0 hover:bg-raised/50">
                      {columns.map((col) => (
                        <td key={col} className="whitespace-nowrap px-3 py-1.5 font-mono text-ink">
                          {row[col] === null || row[col] === undefined ? (
                            <span className="italic text-faint">NULL</span>
                          ) : (
                            String(row[col])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!message && columns.length === 0 && !error && !initError && (
            <div className="flex items-center gap-2 py-2 font-mono text-xs text-faint">
              <span className="text-emerald-500/70">$</span>
              <span className="italic">Run a query to see results here.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
