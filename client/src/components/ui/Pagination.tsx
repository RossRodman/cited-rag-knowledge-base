import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const button =
    'inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs text-ink-soft transition-colors hover:border-line-strong hover:text-ink disabled:pointer-events-none disabled:opacity-40';

  return (
    <nav aria-label="Pagination" className={cn('flex items-center justify-between', className)}>
      <button className={button} disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft className="size-3.5" />
        Previous
      </button>
      <span className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
        Page {page} of {totalPages}
      </span>
      <button className={button} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next
        <ArrowRight className="size-3.5" />
      </button>
    </nav>
  );
}
