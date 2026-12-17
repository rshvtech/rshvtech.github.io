'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  RefreshCw,
  Loader2,
  Database,
  AlertCircle,
} from 'lucide-react';

const SQLJS_INIT_URL = new URL('sql.js/dist/sql-wasm.wasm', import.meta.url);

export interface SqlPlaygroundProps {
  /** Initial SQL shown in the editor. */
  query?: string;
  /** Height of the editor in Tailwind classes. */
  height?: string;
}

/** A row of results, keyed by column name. */
type SqlRow = Record<string, unknown>;

export const SqlPlayground: React.FC<SqlPlaygroundProps> = ({
  query = 'SELECT * FROM students LIMIT 5;',
  height = 'h-64 md:h-96',
}: SqlPlaygroundProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<any>(null);
  const dbRef = useRef<any>(null);

  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');
  const [rows, setRows] = useState<SqlRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  // Seed data for Class 12 Unit 3 (Database / SQL).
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

  // Initialise sql.js (lazy: only when the playground is first mounted).
  const initSql = useCallback(async () => {
    setStatus('loading');
    setInitError(null);
    try {
      const { default: initSqlJs } = await import('sql.js');
      const SQL = await initSqlJs({
        locateFile: (file: string) => {
          if (file === 'sql-wasm.wasm') return SQLJS_INIT_URL.toString();
          return file;
        },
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

  // Run the current query.
  const runQuery = useCallback(() => {
    const view = viewRef.current;
    const source = view ? view.state.doc.toString() : query;
    if (!source.trim()) return;

    setError(null);
    setRows([]);
    setColumns([]);

    const db = dbRef.current;
    if (!db) {
      setError('sql.js is not initialised. Please wait and try again.');
      return;
    }

    try {
      // Allow multiple statements separated by ';'. Only the last SELECT produces rows.
      const statements = source.split(';').map((s: string) => s.trim()).filter(Boolean);
      let lastResult: any = null;

      for (const stmt of statements) {
        try {
          lastResult = db.exec(stmt);
        } catch {
          // Non-SELECT statements (CREATE/INSERT) via exec return [] on success.
        }
      }

      if (!lastResult || lastResult.length === 0) {
        setRows([]);
        setColumns([]);
        return;
      }

      // lastResult is an array of { columns, values } for each SELECT.
      const final = lastResult[lastResult.length - 1];
      setColumns(final.columns);
      setRows(
        final.values.map((row: unknown[]) =>
          Object.fromEntries(final.columns.map((col: string, i: number) => [col, row[i]]))
        )
      );
    } catch (err: any) {
      setError(err?.message ?? String(err ?? 'SQL error'));
    }
  }, [query]);

  const resetDb = useCallback(() => {
    const db = dbRef.current;
    if (!db) return;
    try {
      // Drop and re-seed.
      db.run('DROP TABLE IF EXISTS scores; DROP TABLE IF EXISTS teachers; DROP TABLE IF EXISTS students;');
      db.run(SEED_SQL);
    } catch {
      /* ignore */
    }
    setRows([]);
    setColumns([]);
    setError(null);
  }, []);

  // CodeMirror 6 setup (lazy, dynamic import to keep the initial bundle small).
  useEffect(() => {
    const container = editorRef.current;
    if (!container) return;

    (async () => {
      const { EditorView, basicSetup } = await import('codemirror');
      const { sql } = await import('@codemirror/lang-sql');
      const { EditorState } = await import('@codemirror/state');

      const state = EditorState.create({
        doc: query,
        extensions: [
          basicSetup,
          sql(),
          EditorView.theme(
            {
              '&': { backgroundColor: '#0f172a' },
              '.cm-content': {
                caretColor: '#38bdf8',
                color: '#e2e8f0',
                fontSize: '14px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              },
              '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#38bdf8' },
              '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
                backgroundColor: '#1e3a8a',
              },
              '.cm-gutters': {
                backgroundColor: '#0f172a',
                borderRight: '1px solid #1e293b',
                color: '#64748b',
              },
            },
            { dark: true },
          ),
        ],
      });

      const view = new EditorView({ state, parent: container });
      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external `query` prop.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== query) {
      view.dispatch({ changes: { from: 0, to: current.length, insert: query } });
    }
  }, [query]);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/50 p-4 dark:border-slate-700">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Database className="h-3 w-3" />
          <span>SQL (sql.js · SQLite WASM)</span>
        </div>

        <div className="flex items-center gap-2">
          {status === 'loading' && (
            <div className="flex items-center gap-2 animate-pulse">
              <Loader2 className="h-3 w-3" />
              <span className="text-xs text-slate-400">Loading sql.js…</span>
            </div>
          )}
          {status === 'idle' && initError && (
            <div className="flex items-center gap-2 text-xs text-red-400">
              <AlertCircle className="h-3 w-3" />
              <span title={initError}>sql.js failed to load</span>
            </div>
          )}
          {status === 'ready' && (
            <>
              <button
                onClick={runQuery}
                className="flex items-center gap-2 rounded-md bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
              >
                <Play className="h-3 w-3" /> Run Query
              </button>
              <button
                onClick={resetDb}
                className="flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
                title="Reset seeded data"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>

      <div ref={editorRef} className={height} />

      {(error || initError) && (
        <div className="rounded-md bg-red-900/30 px-3 py-2 text-xs text-red-300 border border-red-500/30">
          {error ?? initError}
        </div>
      )}

      <div className="flex-1 overflow-auto">
        {(rows.length > 0 || columns.length > 0) && (
          <>
            <div className="flex items-center gap-2 mb-1 text-[11px] font-mono text-slate-400">
              {columns.join('   ')}
            </div>
            <div className="overflow-auto max-h-[300px]">
              <table className="text-xs border-collapse">
                <tbody>
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-950/50' : ''}>
                      {columns.map((col) => (
                        <td key={col} className="px-2 py-1 border border-slate-700/40 text-slate-300 font-mono">
                          {String(row[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-1 text-[11px] text-slate-500 font-mono">
              {rows.length} row{rows.length !== 1 ? 's' : ''}
            </div>
          </>
        )}
        {rows.length === 0 && !error && !initError && status === 'ready' && (
          <span className="text-slate-600 italic text-xs">Query results appear here.</span>
        )}
      </div>
    </div>
  );
};
