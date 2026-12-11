import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const TONES = {
  neutral: 'border-line-strong text-ink-soft',
  accent: 'border-accent/30 bg-accent-soft text-accent',
  verified: 'border-verified/30 bg-verified-soft text-verified',
  danger: 'border-danger/30 bg-danger-soft text-danger',
};

interface BadgeProps {
  tone?: keyof typeof TONES;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm border px-1.5 py-px font-mono text-[10px] font-medium tracking-[0.06em] uppercase',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
