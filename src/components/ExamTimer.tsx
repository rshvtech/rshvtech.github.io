'use client';

import { useEffect, useState, useCallback } from 'react';
import { Clock, Play, Pause, RefreshCw } from 'lucide-react';

export interface ExamTimerProps {
  /** Duration in minutes. */
  durationMinutes: number;
  /** Optional callback when time runs out. */
  onTimeUp?: () => void;
  /** Start the timer automatically on mount. */
  autoStart?: boolean;
}

export const ExamTimer: React.FC<ExamTimerProps> = ({
  durationMinutes,
  onTimeUp,
  autoStart = false,
}: ExamTimerProps) => {
  const [seconds, setSeconds] = useState(durationMinutes * 60);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!isRunning || seconds <= 0) return;

    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setCompleted(true);
          setIsRunning(false);
          onTimeUp?.();
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isRunning, seconds, onTimeUp]);

  const reset = useCallback(() => {
    setSeconds(durationMinutes * 60);
    setIsRunning(false);
    setCompleted(false);
  }, [durationMinutes]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  // Warn colour when under 5 minutes.
  const isCritical = seconds <= 5 * 60 && seconds > 0;

  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/50 px-4 py-2">
      <Clock className={`h-5 w-5 ${isCritical ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
      <span className={`font-mono text-lg font-semibold ${
        completed ? 'text-red-400' : isCritical ? 'text-red-400' : 'text-slate-200'
      }`}>
        {formatted}
      </span>

      <div className="flex items-center gap-2 ml-auto">
        {!isRunning && !completed ? (
          <button
            onClick={() => setIsRunning(true)}
            className="flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
            title="Start timer"
          >
            <Play className="h-3 w-3" />
          </button>
        ) : isRunning ? (
          <button
            onClick={() => setIsRunning(false)}
            className="flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
            title="Pause timer"
          >
            <Pause className="h-3 w-3" />
          </button>
        ) : null}
        <button
          onClick={reset}
          className="flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 transition"
          title="Reset timer"
        >
          <RefreshCw className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};
