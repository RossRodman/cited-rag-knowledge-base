import Link from 'next/link';
import { Wordmark } from '@/components/ui/Logo';
import { Links } from '@/config/paths';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6">
      <Wordmark />
      <p className="mt-12 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
        Error 404 — No matching source
      </p>
      <h1 className="mt-3 font-serif text-5xl leading-tight tracking-tight">
        We couldn’t find that page, so we won’t pretend we did.
      </h1>
      <Link
        href={Links.index}
        className="mt-8 inline-flex h-10 w-fit items-center rounded-full bg-ink px-5 text-sm font-medium text-paper hover:bg-ink/85"
      >
        Back to overview
      </Link>
    </div>
  );
}
