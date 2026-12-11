import { Check } from 'lucide-react';

const FOOTNOTES = [
  { n: 1, source: 'Sepsis Protocol v4.pdf', where: 'p. 3, § 2.1' },
  { n: 2, source: 'ED Antibiotic Guide.docx', where: 'p. 11' },
];

export function SampleExcerpt() {
  return (
    <figure className="relative rounded-lg border border-line bg-surface p-6 shadow-[0_1px_0_var(--line),0_24px_48px_-32px_rgb(0_0_0/0.3)]">
      <figcaption className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
        <span>Q · Northwind Health</span>
        <span>Answer 0.8s</span>
      </figcaption>

      <p className="mt-3 font-serif text-lg leading-snug italic text-ink-soft">
        “When should broad-spectrum antibiotics start for suspected sepsis?”
      </p>

      <p className="mt-4 text-[15px] leading-7">
        Start <span className="marker animate-mark">within one hour of recognition</span>
        , after blood cultures are drawn
        <Ref n={1} />. Choose the agent using the department’s local resistance table
        <Ref n={2} />.
      </p>

      <ol className="mt-5 space-y-1.5 border-t border-line pt-4">
        {FOOTNOTES.map(({ n, source, where }) => (
          <li key={n} className="flex items-center gap-3 text-xs">
            <span className="w-3 font-mono text-accent">{n}</span>
            <span className="truncate text-ink">{source}</span>
            <span className="font-mono text-muted">{where}</span>
            <span className="ml-auto inline-flex shrink-0 items-center gap-1 font-mono text-[10px] tracking-wider text-verified uppercase">
              <Check className="size-3" strokeWidth={3} />
              verified
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Ref({ n }: { n: number }) {
  return <sup className="ml-0.5 font-mono text-[10px] font-semibold text-accent">[{n}]</sup>;
}
