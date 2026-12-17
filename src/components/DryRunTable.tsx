'use client';

/**
 * DryRunTable renders a step-by-step variable trace for a small snippet.
 *
 * `steps` is an array of snapshots; each snapshot maps variable names to their
 * values at that point in execution, plus an optional line description.
 *
 * Example:
 *   <DryRunTable
 *     code="i = 0\nwhile i < 3:\n    i += 1"
 *     steps={[
 *       { line: 'i = 0', vars: { i: 0 } },
 *       { line: 'while i < 3', vars: { i: 0 } },
 *       { line: 'i += 1', vars: { i: 1 } },
 *       ...
 *     ]}
 *   />
 */
interface TraceStep {
  line: string;
  vars: Record<string, string | number | boolean | null>;
  changed?: string[]; // variable names that changed in this step
}

export interface DryRunTableProps {
  code: string;
  steps: TraceStep[];
  highlightedLine?: number; // 0-based index of the currently executing step
}

export const DryRunTable: React.FC<DryRunTableProps> = ({
  code,
  steps,
  highlightedLine,
}: DryRunTableProps) => {
  // Collect every variable name that ever appears, in order of first appearance.
  const allVars = new Set<string>();
  steps.forEach((step) => {
    Object.keys(step.vars).forEach((v) => allVars.add(v));
  });
  const varList = Array.from(allVars);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-5 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-300 uppercase tracking-wider">
        <span className="flex items-center gap-1">Dry-Run Trace Table</span>
      </div>

      <div className="rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-400 whitespace-pre-wrap mb-4">
        {code}
      </div>

      <div className="overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="sticky top-0 z-10 bg-slate-900/80 px-3 py-2 text-slate-400 font-mono">
                Step / Line
              </th>
              {varList.map((v) => (
                <th
                  key={v}
                  className="sticky top-0 z-10 bg-slate-900/80 px-2 py-2 text-center text-slate-400 font-mono"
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
                  className={`border-b border-slate-700/40 transition ${
                    isActive
                      ? 'bg-blue-900/30 ring-1 ring-blue-500'
                      : ''
                  }`}
                >
                  <td className="px-3 py-2 font-mono text-slate-300">
                    <span className="mr-2 text-slate-500">{i + 1}.</span>{step.line}
                  </td>
                  {varList.map((v) => {
                    const value = step.vars[v];
                    const isChanged = changed.has(v);
                    const isUndefined = value === null || value === undefined;
                    return (
                      <td
                        key={v}
                        className={`px-2 py-2 text-center font-mono ${
                          isActive ? 'font-medium' : ''
                        } ${isChanged ? 'text-blue-400' : 'text-slate-300'}`}
                      >
                        {isUndefined ? (
                          <span className="text-slate-500 italic">—</span>
                        ) : (
                          typeof value === 'boolean'
                            ? value ? 'True' : 'False'
                            : String(value)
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
        <p className="mt-3 text-[11px] text-slate-500 font-mono">
          Cells highlighted in blue changed value in that step. Blue row =
          currently executing line.
        </p>
      )}
    </div>
  );
};
