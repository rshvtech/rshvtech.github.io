'use client';

import { ListTree } from 'lucide-react';

interface TraceStep {
  line: string;
  vars: Record<string, string | number | boolean | null>;
  changed?: string[];
}

export interface DryRunTableProps {
  code: string;
  steps: TraceStep[];
  highlightedLine?: number;
}

export const DryRunTable: React.FC<DryRunTableProps> = ({
  code,
  steps,
  highlightedLine,
}: DryRunTableProps) => {
  const allVars = new Set<string>();
  steps.forEach((step) => {
    Object.keys(step.vars).forEach((v) => allVars.add(v));
  });
  const varList = Array.from(allVars);

  return (
    <div className="not-prose my-7 overflow-hidden rounded-2xl border border-line bg-surface shadow-soft">
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500 dark:text-violet-300">
          <ListTree className="h-3.5 w-3.5" />
        </span>
        <div>
          <div className="text-sm font-semibold text-ink">Dry-run trace table</div>
          <div className="text-[11px] text-muted">Track every variable, step by step</div>
        </div>
      </div>

      <div className="bg-[#0b1020] px-4 py-3">
        <pre className="overflow-x-auto font-mono text-[12px] leading-relaxed text-slate-200">
          <code>{code}</code>
        </pre>
      </div>

      <div className="overflow-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-line bg-raised">
              <th className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] font-semibold text-muted">
                Step / line
              </th>
              {varList.map((v) => (
                <th
                  key={v}
                  className="whitespace-nowrap px-3 py-2.5 text-center font-mono text-[11px] font-semibold text-muted"
                >
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {steps.map((step, i) => {
              const isActive = highlightedLine === i;
              const changed = new Set(step.changed ?? []);
              return (
                <tr
                  key={i}
                  className={`border-b border-line/60 transition last:border-0 ${
                    isActive ? 'bg-brand/10' : ''
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-2 font-mono text-ink">
                    <span className="mr-2 text-faint">{i + 1}.</span>
                    {step.line}
                  </td>
                  {varList.map((v) => {
                    const value = step.vars[v];
                    const isChanged = changed.has(v);
                    const isUndefined = value === null || value === undefined;
                    return (
                      <td
                        key={v}
                        className={`px-3 py-2 text-center font-mono ${
                          isChanged ? 'font-semibold text-brand' : 'text-muted'
                        }`}
                      >
                        {isUndefined ? (
                          <span className="italic text-faint">—</span>
                        ) : typeof value === 'boolean' ? (
                          value ? (
                            'True'
                          ) : (
                            'False'
                          )
                        ) : (
                          String(value)
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {steps.length > 0 && (
        <div className="border-t border-line px-4 py-2.5 text-[11px] text-muted">
          Blue values changed in that step{highlightedLine !== undefined ? ' · highlighted row = active step' : ''}.
        </div>
      )}
    </div>
  );
};
