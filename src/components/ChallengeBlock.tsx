'use client';

import { useState, useCallback } from 'react';
import { Play, CheckCircle, RefreshCw } from 'lucide-react';

export interface ChallengeBlockProps {
  title: string;
  description: string;
  initialCode?: string;
  /** Assert-style test cases: array of { code, expected } */
  tests: Array<{ code: string; expected: string }>;
  /** Function to run user code + tests (provided by parent via Pyodide). */
  onRunTests: (userCode: string) => Promise<{ passed: boolean; results: Array<{ name: string; passed: boolean; actual?: string; expected?: string }> }>;
}

export const ChallengeBlock: React.FC<ChallengeBlockProps> = ({
  title,
  description,
  initialCode = '',
  tests,
  onRunTests,
}: ChallengeBlockProps) => {
  const [code, setCode] = useState(initialCode);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<
    Array<{ name: string; passed: boolean; actual?: string; expected?: string }>
  | null>(null);
  const [overallPassed, setOverallPassed] = useState<boolean | null>(null);

  const handleRun = useCallback(async () => {
    setRunning(true);
    setResults(null);
    setOverallPassed(null);
    try {
      const res = await onRunTests(code);
      setResults(res.results);
      setOverallPassed(res.passed);
    } catch {
      setOverallPassed(false);
      setResults([]);
    } finally {
      setRunning(false);
    }
  }, [code, onRunTests]);

  const handleReset = useCallback(() => {
    setCode(initialCode);
    setResults(null);
    setOverallPassed(null);
  }, [initialCode]);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-5 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-3">
        <span className="flex items-center gap-1 text-xs font-semibold text-blue-400 uppercase tracking-wider">
          <Play className="h-3 w-3" />
          Challenge
        </span>
        <span className="text-xs text-slate-500 ml-auto">{tests.length} test case{tests.length !== 1 ? 's' : ''}</span>
      </div>

      <h3 className="mb-2 text-sm font-semibold text-slate-200">{title}</h3>
      <p className="mb-4 text-sm text-slate-400 leading-relaxed">{description}</p>

      <div className="mb-4">
        <label className="mb-2 block text-xs font-medium text-slate-400">Your code</label>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full min-h-[160px] rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        />
      </div>

      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={handleRun}
          disabled={running}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {running ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          <span>Run Tests</span>
        </button>
        <button
          onClick={handleReset}
          className="rounded-md bg-slate-800 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700 transition"
        >
          Reset
        </button>
      </div>

      {overallPassed === true && (
        <div className="rounded-lg border border-green-500/40 bg-green-900/20 p-3">
          <div className="flex items-center gap-2 text-green-400 text-xs font-medium mb-1">
            <CheckCircle className="h-4 w-4" />
            <span>All tests passed! Well done.</span>
          </div>
        </div>
      )}
      {overallPassed === false && results && results.length > 0 && (
        <div className="space-y-2">
          {results.map((r, i) => (
            <div key={i} className="flex items-start gap-2 rounded-md border p-2">
              <span className={r.passed ? 'text-green-400' : 'text-red-400'}>{r.passed ? '✓' : '✗'}</span>
              <div className="text-xs">
                <span className="font-medium text-slate-300">Test {i + 1}</span>
                {!r.passed && (
                  <div className="text-slate-500">
                    expected: {r.expected} · got: {r.actual}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
