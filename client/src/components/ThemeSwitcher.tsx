'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';

const ORDER = ['system', 'light', 'dark'] as const;

const META = {
  system: { label: 'Auto', icon: Monitor },
  light: { label: 'Light', icon: Sun },
  dark: { label: 'Dark', icon: Moon },
};

const subscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const current = mounted && theme && theme in META ? (theme as keyof typeof META) : 'system';
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const { label, icon: Icon } = META[current];

  return (
    <button
      onClick={() => setTheme(next)}
      aria-label={`Theme: ${label}. Switch to ${META[next].label}`}
      title={`Theme: ${label}`}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[11px] tracking-[0.06em] text-ink-soft uppercase transition-colors hover:border-line-strong hover:text-ink',
        className,
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
