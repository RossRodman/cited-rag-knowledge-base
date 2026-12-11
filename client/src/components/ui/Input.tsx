'use client';

import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  aside?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function Input({ label, hint, error, aside, className, id, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy = error || hint ? `${inputId}-description` : undefined;

  return (
    <div className={className}>
      {(label || aside) && (
        <div className="mb-2 flex items-baseline justify-between">
          {label && (
            <label
              htmlFor={inputId}
              className="font-mono text-[11px] tracking-[0.08em] text-muted uppercase"
            >
              {label}
            </label>
          )}
          {aside}
        </div>
      )}

      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          'h-11 w-full rounded-md border bg-surface px-3.5 text-[15px] text-ink transition-[border-color,box-shadow] placeholder:text-muted/70',
          'focus:border-accent focus:ring-4 focus:ring-accent/12 focus:outline-none',
          'disabled:cursor-default disabled:bg-sunken disabled:text-muted',
          error ? 'border-danger' : 'border-line-strong',
        )}
        {...props}
      />

      {(error || hint) && (
        <p id={describedBy} className={cn('mt-1.5 text-xs', error ? 'text-danger' : 'text-muted')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
