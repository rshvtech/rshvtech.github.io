'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { python } from '@codemirror/lang-python';
import { EditorState } from '@codemirror/state';
import {
  Play,
  StopCircle,
  RefreshCw,
  Loader2,
  FileText,
  AlertCircle,
} from 'lucide-react';

const WORKER_URL = new URL('../workers/pyodide.worker.ts', import.meta.url);

export interface PyPlaygroundProps {
  /** Initial source code shown in the editor. */
  code?: string;
  /** Optional list of packages to load with Pyodide (e.g. ['numpy']). */
  packages?: string[];
  /** Height of the editor in Tailwind classes. */
  height?: string;
}

/** A single line of console output. */
interface OutputLine {
  kind: 'stdout' | 'stderr' | 'result';
  text: string;
}

export const PyPlayground: React.FC<PyPlaygroundProps> = ({
  code = '',
  packages,
  height = 'h-64 md:h-96',
}: PyPlaygroundProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const initPromiseRef = useRef<Promise<void> | null>(null);

  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'running'>('idle');
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [initError, setInitError] = useState<string | null>(null);
  const [availableFiles, setAvailableFiles] = useState<string[]>([]);

  // Create / recreate the Pyodide worker and initialise it.
  const initWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setInitError(null);
    setStatus('loading');

    const worker = new Worker(WORKER_URL, { type: 'module' });
    workerRef.current = worker;

    let settled = false;
    initPromiseRef.current = new Promise((resolve, reject) => {
      const onMessage = (event: MessageEvent) => {
        const { type } = event.data ?? {};
        switch (type) {
          case 'READY': {
            settled = true;
            setStatus('ready');
            setAvailableFiles((event.data.files as string[]) ?? []);
            resolve();
            break;
          }
          case 'INIT_ERROR': {
            settled = true;
            setStatus('idle');
            setInitError(event.data.error ?? 'Failed to initialise Pyodide');
            reject(new Error(event.data.error ?? 'Failed to initialise Pyodide'));
            break;
          }
        }
      };
      const onError = (err: ErrorEvent) => {
        if (!settled) {
          settled = true;
          setStatus('idle');
          setInitError('Pyodide worker failed to load');
          reject(err.error ?? err.message ?? 'Pyodide worker failed to load');
        }
      };
      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);
    });

    worker.postMessage({ type: 'INIT', packages: packages ?? [] });

    return initPromiseRef.current;
  }, [packages, WORKER_URL]);

  // Terminate the current interpreter cleanly (for infinite loops).
  const terminateWorker = useCallback(() => {
    const worker = workerRef.current;
    if (!worker) return;
    worker.postMessage({ type: 'TERMINATE' });
    setStatus('idle');
  }, []);

  // Restart worker (stop + fresh init).
  const restartWorker = useCallback(() => {
    terminateWorker();
    initWorker();
  }, [terminateWorker, initWorker]);

  // Run the current editor code.
  const runCode = useCallback(() => {
    const view = viewRef.current;
    const source = view ? view.state.doc.toString() : code;
    if (!source.trim()) return;

    setOutput([]);
    setStatus('running');

    const worker = workerRef.current;
    if (!worker) {
      // Worker not ready yet — initialise first, then run.
      initWorker().then(() => {
        workerRef.current?.postMessage({ type: 'RUN', code: source });
      });
      return;
    }

    worker.postMessage({ type: 'RUN', code: source });
  }, [code, initWorker]);

  // Handle worker runtime messages (stdout/stderr/result/done).
  useEffect(() => {
    const worker = workerRef.current;
    if (!worker) return;

    const onMessage = (event: MessageEvent) => {
      const { type } = event.data ?? {};
      switch (type) {
        case 'STDOUT': {
          const text = event.data.text ?? '';
          setOutput((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.kind === 'stdout') {
              last.text += text;
            } else {
              prev.push({ kind: 'stdout', text });
            }
            return prev;
          });
          break;
        }
        case 'STDERR': {
          const text = event.data.text ?? '';
          setOutput((prev) => {
            const last = prev[prev.length - 1];
            if (last && last.kind === 'stderr') {
              last.text += text;
            } else {
              prev.push({ kind: 'stderr', text });
            }
            return prev;
          });
          break;
        }
        case 'RESULT': {
          const value = event.data.value ?? '';
          setOutput((prev) => [...prev, { kind: 'result', text: String(value) }]);
          break;
        }
        case 'DONE': {
          setStatus('ready');
          break;
        }
        case 'TERMINATED': {
          setStatus('idle');
          setOutput((prev) => [
            ...prev,
            { kind: 'stderr', text: '[Execution terminated by user]\n' },
          ]);
          break;
        }
      }
    };

    worker.addEventListener('message', onMessage);
    return () => worker.removeEventListener('message', onMessage);
  }, []);

  // Initialise editor on mount.
  useEffect(() => {
    const container = editorRef.current;
    if (!container) return;

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        python(),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            // Keep the local `code` prop in sync is not needed; editor owns state.
          }
        }),
        EditorView.theme(
          {
            '&': {
              backgroundColor: '#0f172a',
            },
            '.cm-content': {
              caretColor: '#38bdf8',
              color: '#e2e8f0',
              fontSize: '14px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            },
            '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#38bdf8' },
            '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content .cm-selection': {
              backgroundColor: '#1e3a8a',
            },
            '.cm-gutters': {
              backgroundColor: '#0f172a',
              borderRight: '1px solid #1e293b',
              color: '#64748b',
            },
            '.cm-activeLineGutter': {
              backgroundColor: '#1e293b',
            },
            '.cm-activeLine': {
              backgroundColor: '#1e293b',
            },
          },
          { dark: true },
        ),
      ],
    });

    const view = new EditorView({
      state,
      parent: container,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update editor doc when `code` prop changes externally.
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== code) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: code },
      });
    }
  }, [code]);

  const canTerminate = status === 'running';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-slate-900/50 p-4 dark:border-slate-700">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <FileText className="h-3 w-3" />
          <span>Python (Pyodide · WASM)</span>
        </div>

        <div className="flex items-center gap-2">
          {status === 'loading' && (
            <div className="flex items-center gap-2 animate-pulse">
              <Loader2 className="h-3 w-3" />
              <span className="text-xs text-slate-400">Loading Pyodide…</span>
            </div>
          )}
          {status === 'idle' && initError && (
            <div className="flex items-center gap-2 text-xs text-red-400">
              <AlertCircle className="h-3 w-3" />
              <span title={initError}>Pyodide failed to load</span>
            </div>
          )}
          {status === 'ready' && (
            <>
              <button
                onClick={runCode}
                disabled={status !== 'ready'}
                className="flex items-center gap-2 rounded-md bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Play className="h-3 w-3" /> Run Code
              </button>
              <button
                onClick={terminateWorker}
                disabled={!canTerminate}
                className="flex items-center gap-2 rounded-md bg-red-900/40 px-3 py-1.5 text-xs text-red-300 hover:bg-red-900/60 disabled:opacity-50 disabled:cursor-not-allowed transition border border-red-500/30"
                title="Stop / Terminate (kills & restarts the worker)"
              >
                <StopCircle className="h-3 w-3" />
              </button>
              <button
                onClick={restartWorker}
                className="flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
                title="Restart worker"
              >
                <RefreshCw className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>

      <div ref={editorRef} className={height} />

      {availableFiles.length > 0 && status === 'ready' && (
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <span className="font-mono">Virtual files:</span>
          {availableFiles.map((f) => (
            <span key={f} className="font-mono text-slate-400">
              {'/' + f}
            </span>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-auto rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-400">
        {output.length === 0 ? (
          <span className="text-slate-600 italic">Output will appear here.</span>
        ) : (
          output.map((line, i) => (
            <div
              key={i}
              className="mb-1 last:mb-0 break-all whitespace-pre"
              style={{
                color:
                  line.kind === 'stderr'
                    ? '#f87171'
                    : line.kind === 'result'
                    ? '#a78bfa'
                    : '#cbd5e1',
              }}
            >
              {line.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
