'use client';

import type { ComponentType, ReactNode } from 'react';
import { Info, Lightbulb, TriangleAlert, GraduationCap, Sparkles, BookOpen } from 'lucide-react';

type CalloutType = 'info' | 'tip' | 'warning' | 'exam' | 'key' | 'definition';

const STYLES: Record<
  CalloutType,
  { box: string; icon: string; label: string; Icon: ComponentType<{ className?: string }> }
> = {
  info: {
    box: 'border-info/25 bg-info/[0.07]',
    icon: 'bg-info/15 text-info',
    label: 'Note',
    Icon: Info,
  },
  tip: {
    box: 'border-success/25 bg-success/[0.07]',
    icon: 'bg-success/15 text-success',
    label: 'Tip',
    Icon: Lightbulb,
  },
  warning: {
    box: 'border-accent/30 bg-accent/[0.08]',
    icon: 'bg-accent/15 text-accent',
    label: 'Watch out',
    Icon: TriangleAlert,
  },
  exam: {
    box: 'border-brand/25 bg-brand/[0.06]',
    icon: 'bg-brand/15 text-brand',
    label: 'Exam focus',
    Icon: GraduationCap,
  },
  key: {
    box: 'border-violet-500/25 bg-violet-500/[0.06]',
    icon: 'bg-violet-500/15 text-violet-500 dark:text-violet-300',
    label: 'Key idea',
    Icon: Sparkles,
  },
  definition: {
    box: 'border-line bg-raised/60',
    icon: 'bg-ink/10 text-ink',
    label: 'Definition',
    Icon: BookOpen,
  },
};

export interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}

export const Callout: React.FC<CalloutProps> = ({ type = 'info', title, children }: CalloutProps) => {
  const cfg = STYLES[type] ?? STYLES.info;
  const { Icon } = cfg;
  return (
    <div className={`not-prose my-6 flex gap-3.5 rounded-2xl border px-4 py-4 ${cfg.box}`}>
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${cfg.icon}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1 text-[13px] font-semibold text-ink">{title ?? cfg.label}</div>
        <div className="text-[13.5px] leading-relaxed text-muted [&_code]:rounded [&_code]:bg-brand/10 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-brand [&_p]:m-0 [&_p+p]:mt-2 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1 [&_strong]:font-semibold [&_strong]:text-ink">
          {children}
        </div>
      </div>
    </div>
  );
};
