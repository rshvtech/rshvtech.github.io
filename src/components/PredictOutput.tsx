'use client';

import { useState, useCallback } from 'react';
import { Eye, EyeOff, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

export interface PredictOutputProps {
  /** The code the student should predict output for. */
  code: string;
  /** The expected correct output. */
  expectedOutput: string;
  /** Explanation shown after revealing. */
  explanation?: string;
  /** Common mistake hint. */
  commonMistake?: string;
}

export const PredictOutput: React.FC<PredictOutputProps> = ({
  code,
  expectedOutput,
  explanation,
  commonMistake,
}: PredictOutputProps) => {
  const [prediction, setPrediction] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [showExpected, setShowExpected] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const isCorrect = submitted
    ? prediction.trim().toLowerCase() === expectedOutput.trim().toLowerCase()
    : null;

  const handleSubmit = useCallback(() => {
    setSubmitted(true);
    setRevealed(true);
  }, []);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-5 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
        <span className="flex items-center gap-1">
          <Eye className="h-3 w-3" />
          Predict the Output
        </span>
        <span className="text-slate-500">· no peeking before you guess</span>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-300 whitespace-pre-wrap mb-4">
        {code}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <textarea
          value={prediction}
          onChange={(e) => setPrediction(e.target.value)}
          placeholder="Type your predicted output here…"
          className="flex-1 min-h-[100px] rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-y"
        />
        <button
          onClick={handleSubmit}
          disabled={submitted || !prediction.trim()}
          className="rounded-md bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {submitted ? 'Submitted' : 'Submit Guess'}
        </button>
      </div>

      {submitted && (
        <div className="mt-4 flex items-center gap-3">
          {isCorrect ? (
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Correct!</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-red-400">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Not quite right.</span>
            </div>
          )}
        </div>
      )}

      <div className="mt-4">
        <button
          onClick={() => setShowExpected((s) => !s)}
          className="flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
        >
          {showExpected ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          <span>{showExpected ? 'Hide' : 'Show'} expected output</span>
        </button>

        {showExpected && (
          <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-300 whitespace-pre-wrap">
            {expectedOutput}
          </div>
        )}
      </div>

      {revealed && explanation && (
        <details className="mt-4 group">
          <summary className="cursor-pointer flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1.5 text-xs text-blue-400 hover:bg-slate-700 transition">
            <RefreshCw className="h-3 w-3" />
            Why this answer?
          </summary>
          <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-300 whitespace-pre-wrap">
            {explanation}
          </div>
        </details>
      )}

      {revealed && commonMistake && (
        <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-900/20 p-3 text-xs text-amber-300">
          <span className="font-bold">Common mistake:</span> {commonMistake}
        </div>
      )}
    </div>
  );
};
