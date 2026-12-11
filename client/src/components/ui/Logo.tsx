import { cn } from '@/lib/cn';

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-7', className)} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="var(--ink)" />
      <path
        d="M20.5 11.2a7 7 0 1 0 0 9.6"
        fill="none"
        stroke="var(--paper)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="8.5" r="2.6" fill="var(--accent)" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <Logo />
      <span className="font-serif text-[22px] leading-none font-medium tracking-tight">
        Cited
        <sup className="ml-0.5 font-mono text-[10px] font-medium text-accent">1</sup>
      </span>
    </span>
  );
}
