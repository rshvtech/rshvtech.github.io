'use client';

import { useCallback, useId, useState } from 'react';
import { Eye, EyeOff, CheckCircle2, XCircle, Lightbulb, Terminal } from 'lucide-react';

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

function normalize(value: string): string {
  return value
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

export const PredictOutput: React.FC<PredictOutputProps> = ({
  code,
  expectedOutput,
  explanation,
  commonMistake,
}: PredictOutputProps) => {
  const inputId = useId();
  const [prediction, setPrediction] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const isCorrect = submitted && normalize(prediction) === normalize(expectedOutput);

  const handleSubmit = useCallback(() => {
    if (!prediction.trim()) return;
    setSubmitted(true);
    setShowAnswer(true);
  }, [prediction]);

  const reveal = useCallback(() => {
    setShowAnswer((s) => !s);
  }, []);

  return (
    <div className="not-prose my-7 overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Eye className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-sm font-semibold text-ink">Predict the output</div>
            <div className="text-[11px] text-muted">Think first, then check your answer</div>
          </div>
        </div>
        <span className="rounded-full border border-line bg-raised px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
          Output question
        </span>
      </div>

      <div className="bg-[#0b1020] px-4 py-3.5">
        <pre className="overflow-x-auto font-mono text-[12.5px] leading-relaxed text-slate-200">
          <code>{code}</code>
        </pre>
      </div>

      <div className="p-4">
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-medium text-muted">
          Your prediction
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <textarea
            id={inputId}
            value={prediction}
            onChange={(e) => {
              setPrediction(e.target.value);
              if (submitted) setSubmitted(false);
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit();
            }}
            placeholder="Type the exact output line by line…"
            rows={3}
            spellCheck={false}
            className="min-h-[84px] flex-1 resize-y rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-xs text-ink placeholder:text-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!prediction.trim()}
            className="h-10 shrink-0 self-start rounded-xl bg-brand px-4 text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Check answer
          </button>
        </div>

        {submitted && (
          <div
            className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
              isCorrect
                ? 'border-success/30 bg-success/10 text-success'
                : 'border-danger/30 bg-danger/10 text-danger'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <div className="font-semibold">{isCorrect ? 'Spot on!' : 'Not quite — compare below.'}</div>
              {!isCorrect && (
                <div className="mt-1 text-xs text-muted">
                  Check operator precedence, indexing, mutability, and exact spacing / new lines.
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={reveal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-raised hover:text-ink"
          >
            {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showAnswer ? 'Hide answer' : 'Show answer'}
          </button>
        </div>

        {showAnswer && (
          <div className="mt-4 space-y-3 border-t border-line pt-4">
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                <Terminal className="h-3.5 w-3.5" />
                Expected output
              </div>
              <pre className="overflow-x-auto rounded-xl border border-line bg-[#070b14] px-3.5 py-3 font-mono text-xs leading-relaxed text-emerald-300">
                {expectedOutput}
              </pre>
            </div>

            {explanation && (
              <div className="rounded-xl border border-line bg-raised/60 px-3.5 py-3 text-[13px] leading-relaxed text-muted">
                <div className="mb-1 text-xs font-semibold text-ink">Why?</div>
                {explanation}
              </div>
            )}

            {commonMistake && (
              <div className="flex gap-2.5 rounded-xl border border-accent/30 bg-accent/[0.08] px-3.5 py-3 text-[13px] leading-relaxed text-muted">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <span className="font-semibold text-ink">Common mistake: </span>
                  {commonMistake}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
