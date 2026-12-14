import type { LibraryStats } from '@/api';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

interface LibraryStatsStripProps {
  stats: LibraryStats | undefined;
  className?: string;
}

export function LibraryStatsStrip({ stats, className }: LibraryStatsStripProps) {
  const items = [
    { label: 'Documents', value: stats?.documents },
    { label: 'Indexed passages', value: stats?.chunks },
    { label: 'PDF pages', value: stats?.pages },
    {
      label: stats?.failed ? 'Indexing · failed' : 'Indexing now',
      value: stats
        ? stats.failed
          ? `${stats.inProgress} · ${stats.failed}`
          : stats.inProgress
        : undefined,
      live: Boolean(stats?.inProgress),
    },
  ];

  return (
    <dl className={cn('grid grid-cols-2 border-y border-line lg:grid-cols-4', className)}>
      {items.map(({ label, value, live }, index) => (
        <div
          key={label}
          className={cn(
            'py-5 pr-4',
            index % 2 === 1 && 'border-l border-line pl-5',
            index >= 2 && 'border-t border-line lg:border-t-0',
            index === 2 && 'lg:border-l lg:pl-5',
          )}
        >
          <dt className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
            {live && <span className="size-1.5 animate-ink rounded-full bg-accent" />}
            {label}
          </dt>
          <dd className="mt-2 font-serif text-4xl tracking-tight tabular-nums">
            {value === undefined ? (
              <span className="inline-block h-8 w-12 animate-ink rounded bg-sunken align-middle" />
            ) : typeof value === 'number' ? (
              formatNumber(value)
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
