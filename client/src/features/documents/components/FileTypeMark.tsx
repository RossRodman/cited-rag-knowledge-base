import type { DocumentFileType } from '@/api';
import { cn } from '@/lib/cn';

const TONES: Record<DocumentFileType, string> = {
  pdf: 'text-danger',
  docx: 'text-accent',
  md: 'text-ink-soft',
  txt: 'text-muted',
};

export function FileTypeMark({ type, className }: { type: DocumentFileType; className?: string }) {
  return (
    <span
      aria-label={`${type.toUpperCase()} file`}
      className={cn(
        'relative inline-flex h-10 w-8 shrink-0 items-end justify-center rounded-[3px] border border-line-strong bg-surface pb-1',
        className,
      )}
    >
      <span className="absolute -top-px -right-px size-2.5 rounded-bl-[3px] border-b border-l border-line-strong bg-paper" />
      <span
        className={cn('font-mono text-[8.5px] font-semibold tracking-wider uppercase', TONES[type])}
      >
        {type}
      </span>
    </span>
  );
}
