import { Logo } from './Logo';

export function FullScreenLoader() {
  return (
    <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
      <div className="flex flex-col items-center gap-4">
        <Logo className="size-9" />
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{ animationDelay: `${i * 0.2}s` }}
              className="size-1.5 animate-ink rounded-full bg-ink"
            />
          ))}
        </span>
      </div>
    </div>
  );
}
