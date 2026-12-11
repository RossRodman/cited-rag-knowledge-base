import { cn } from '@/lib/cn';

interface AvatarProps {
  name: string;
  className?: string;
}

function initialsOf(name: string) {
  return name
    .replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, '')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function Avatar({ name, className }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center rounded-md border border-line-strong bg-sunken font-serif text-[15px] text-ink',
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
