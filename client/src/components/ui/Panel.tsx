import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface PanelProps {
  kicker?: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ kicker, title, action, children, className }: PanelProps) {
  return (
    <section className={cn('rounded-lg border border-line bg-surface', className)}>
      <header className="flex items-end justify-between gap-4 border-b border-line px-5 pt-4 pb-3">
        <div>
          {kicker && (
            <p className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">{kicker}</p>
          )}
          <h2 className="mt-0.5 font-serif text-xl tracking-tight">{title}</h2>
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}
