'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { python } from '@codemirror/lang-python';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import {
  Play,
  Square,
  RotateCcw,
  Copy,
  Check,
  Terminal,
  Loader2,
  AlertCircle,
  Keyboard,
  Braces,
} from 'lucide-react';

export interface PyPlaygroundProps {
  /** Initial source code shown in the editor. */
  code?: string;
  /** Optional values for input(), one per line. */
  stdin?: string;
  /** Height of the editor in Tailwind classes. */
  height?: string;
  /** Optional title shown in the playground header. */
  title?: string;
}

interface OutputLine {
  kind: 'stdout' | 'stderr' | 'system';
  text: string;
}

const EDITOR_THEME = EditorView.theme(
  {
    '&': {
      backgroundColor: '#0b1020',
      color: '#e2e8f0',
      fontSize: '13.5px',
    },
    '.cm-content': {
      caretColor: '#60a5fa',
      color: '#e2e8f0',
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
      padding: '14px 0',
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
      paddingLeft: '4px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(148, 163, 184, 0.07)',
      color: '#94a3b8',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(148, 163, 184, 0.06)',
    },
    '.cm-foldGutter': { color: '#475569' },
    '.cm-matchingBracket': {
      backgroundColor: 'rgba(96, 165, 250, 0.2)',
      outline: '1px solid rgba(96, 165, 250, 0.4)',
    },
    '.cm-tooltip': {
      backgroundColor: '#111827',
      border: '1px solid #1f2937',
      color: '#e2e8f0',
    },
    '.cm-scroller': {
      fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    },
  },
  { dark: true },
);

export const PyPlayground: React.FC<PyPlaygroundProps> = ({
  code = '',
  stdin = '',
  height = 'h-60 md:h-72',
  title = 'Python Playground',
}: PyPlaygroundProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const initResolveRef = useRef<(() => void) | null>(null);
  const initRejectRef = useRef<((err: Error) => void) | null>(null);
  const startedAtRef = useRef<number>(0);
  const runCodeRef = useRef<() => void>(() => {});

  const [status, setStatus] = useState<'idle' | 'loading' | 'running'>('idle');
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [initError, setInitError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [elapsed, setElapsed] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState(stdin);
  const [showInput, setShowInput] = useState(Boolean(stdin));
  const [files, setFiles] = useState<string[]>([]);

  const appendOutput = useCallback((kind: OutputLine['kind'], text: string) => {
    setOutput((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.kind === kind && kind !== 'system') {
        const copy = [...prev];
        copy[copy.length - 1] = { ...last, text: last.text + text };
        return copy;
      }
      return [...prev, { kind, text }];
    });
  }, []);

  const disposeWorker = useCallback(() => {
    const worker = workerRef.current;
    if (worker) {
      worker.terminate();
      workerRef.current = null;
    }
    initResolveRef.current = null;
    initRejectRef.current = null;
  }, []);

  const ensureWorker = useCallback((): Promise<Worker> => {
    if (workerRef.current) return Promise.resolve(workerRef.current);

    return new Promise((resolve, reject) => {
      try {
        const worker = new Worker(new URL('../workers/pyodide.worker.ts', import.meta.url), {
          type: 'module',
        });
        workerRef.current = worker;
        initResolveRef.current = () => resolve(worker);
        initRejectRef.current = reject;

        worker.addEventListener('message', (event: MessageEvent) => {
          const { type } = event.data ?? {};
          switch (type) {
            case 'READY': {
              setStatus((s) => (s === 'loading' ? 'idle' : s));
              setFiles((event.data.files as string[]) ?? []);
              const r = initResolveRef.current;
              initResolveRef.current = null;
              initRejectRef.current = null;
              r?.();
              break;
            }
            case 'STDOUT': {
              appendOutput('stdout', event.data.text ?? '');
              break;
            }
            case 'STDERR': {
              appendOutput('stderr', event.data.text ?? '');
              break;
            }
            case 'DONE': {
              setStatus('idle');
              if (startedAtRef.current) {
                setElapsed(((performance.now() - startedAtRef.current) / 1000).toFixed(2) + 's');
              }
              break;
            }
            case 'INIT_ERROR': {
              const message = event.data.error ?? 'Failed to initialise Python';
              setInitError(message);
              setStatus('idle');
              const rejectFn = initRejectRef.current;
              initResolveRef.current = null;
              initRejectRef.current = null;
              rejectFn?.(new Error(message));
              disposeWorker();
              break;
            }
            default:
              break;
          }
        });

        worker.addEventListener('error', (event: ErrorEvent) => {
          const message = event.message || 'Python worker failed to load';
          setInitError(message);
          setStatus('idle');
          const rejectFn = initRejectRef.current;
          initResolveRef.current = null;
          initRejectRef.current = null;
          rejectFn?.(new Error(message));
          disposeWorker();
        });

        worker.postMessage({ type: 'INIT' });
      } catch (err: any) {
        setInitError(err?.message ?? 'Could not start the Python worker');
        setStatus('idle');
        reject(err);
      }
    });
  }, [appendOutput, disposeWorker]);

  const runCode = useCallback(async () => {
    const view = viewRef.current;
    const source = view ? view.state.doc.toString() : code;
    if (!source.trim() || status === 'running' || status === 'loading') return;

    setOutput([]);
    setElapsed(null);
    setInitError(null);
    setStatus('loading');

    try {
      // Don't show the loading state if the worker is already warm.
      if (workerRef.current) setStatus('loading');
      const worker = await ensureWorker();
      startedAtRef.current = performance.now();
      setStatus('running');
      worker.postMessage({ type: 'RUN', code: source, stdin: inputValue });
    } catch (err: any) {
      setInitError(err?.message ?? 'Python failed to load');
      setStatus('idle');
    }
  }, [code, ensureWorker, inputValue, status]);

  runCodeRef.current = runCode;

  const stopCode = useCallback(() => {
    disposeWorker();
    setStatus('idle');
    setElapsed(null);
    appendOutput(
      'system',
      '\n[Execution stopped] Python worker restarted — press Run to try again.',
    );
  }, [appendOutput, disposeWorker]);

  const resetCode = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } });
    setOutput([]);
    setElapsed(null);
    setInitError(null);
  }, [code]);

  const copyCode = useCallback(async () => {
    const view = viewRef.current;
    const text = view ? view.state.doc.toString() : code;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }, [code]);

  useEffect(() => {
    const container = editorRef.current;
    if (!container) return;

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        python(),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              runCodeRef.current();
              return true;
            },
          },
        ]),
        EDITOR_THEME,
      ],
    });

    const view = new EditorView({ state, parent: container });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
      disposeWorker();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep editor in sync when a parent swaps `code` (e.g. Practical Lab).
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== code) {
      view.dispatch({ changes: { from: 0, to: current.length, insert: code } });
      setOutput([]);
      setElapsed(null);
      setInitError(null);
    }
  }, [code]);

  useEffect(() => {
    if (stdin) {
      setInputValue(stdin);
      setShowInput(true);
    }
  }, [stdin]);

  return (
    <div className="not-prose my-7 overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
            <Braces className="h-4 w-4" />
          </span>
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span>{title}</span>
              <span className="hidden items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-success sm:inline-flex">
                Wasm
              </span>
            </div>
            <div className="text-[11px] text-muted">
              Runs entirely in your browser · Pyodide · <kbd className="rounded border border-line bg-raised px-1 font-mono text-[10px]">Ctrl/⌘</kbd> + <kbd className="rounded border border-line bg-raised px-1 font-mono text-[10px]">Enter</kbd>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowInput((s) => !s)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
              showInput
                ? 'border-brand/30 bg-brand/10 text-brand'
                : 'border-line bg-surface text-muted hover:bg-raised hover:text-ink'
            }`}
            title="Set input() values"
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Input</span>
          </button>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
            title="Copy code"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            type="button"
            onClick={resetCode}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
            title="Reset code"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          {status === 'running' ? (
            <button
              type="button"
              onClick={stopCode}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-danger px-3 text-xs font-semibold text-white transition hover:opacity-90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={runCode}
              disabled={status === 'loading'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              {status === 'loading' ? 'Loading…' : 'Run'}
            </button>
          )}
        </div>
      </div>

      {/* Input box */}
      {showInput && (
        <div className="border-b border-line bg-raised/50 px-4 py-3">
          <label className="mb-1.5 block text-[11px] font-medium text-muted">
            Program input — one value per line, consumed in order by <code className="font-mono text-brand">input()</code>
          </label>
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            rows={2}
            spellCheck={false}
            placeholder="e.g. Aman&#10;12"
            className="w-full resize-y rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-ink placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
      )}

      {/* Editor */}
      <div className="relative bg-[#0b1020]">
        <div ref={editorRef} className={`${height} overflow-auto`} />
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#0b1020]/80 text-xs text-slate-300 backdrop-blur-sm">
            <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
            <span>Starting Python engine… (first run loads ~12 MB once)</span>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 bg-[#0d1224] px-4 py-2 text-[10.5px] text-slate-400">
          <span className="font-mono text-slate-500">virtual files:</span>
          {files.map((f) => (
            <span key={f} className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-slate-300">
              {f}
            </span>
          ))}
        </div>
      )}

      {/* Output terminal */}
      <div className="border-t border-line bg-[#070b14]">
        <div className="flex items-center justify-between border-b border-white/5 px-4 py-2">
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-slate-500" />
            <span>Output</span>
            {elapsed && (
              <span className="rounded-full bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                {elapsed}
              </span>
            )}
          </div>
          {output.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setOutput([]);
                setElapsed(null);
              }}
              className="text-[11px] text-slate-500 transition hover:text-slate-300"
            >
              Clear
            </button>
          )}
        </div>
        <div className="max-h-72 min-h-[86px] overflow-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed">
          {initError && (
            <div className="mb-2 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{initError}</span>
            </div>
          )}
          {output.length === 0 && !initError ? (
            <div className="flex items-center gap-2 text-slate-600">
              <span className="text-emerald-500/70">$</span>
              <span className="italic">Press Run to execute your Python code.</span>
            </div>
          ) : (
            output.map((line, i) => (
              <div
                key={i}
                className={`whitespace-pre-wrap break-words ${
                  line.kind === 'stderr'
                    ? 'text-red-400'
                    : line.kind === 'system'
                    ? 'text-slate-500'
                    : 'text-slate-200'
                }`}
              >
                {line.kind === 'stderr' ? line.text : line.text}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
