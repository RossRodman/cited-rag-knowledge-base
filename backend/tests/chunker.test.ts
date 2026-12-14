import { describe, expect, it } from 'vitest';
import { chunkDocument } from '../src/ingestion/chunker';

const sentence = (n: number) => `Sentence number ${n} explains one specific rule in detail.`;
const paragraph = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => sentence(from + i)).join(' ');

describe('chunkDocument', () => {
  it('starts a new chunk at every heading and records it', () => {
    const chunks = chunkDocument([
      { pageNumber: null, text: '# Policy\n\nIntro text.\n\n## Scope\n\nApplies to all staff.' },
    ]);

    expect(chunks.map((c) => [c.heading, c.content])).toEqual([
      ['Policy', 'Intro text.'],
      ['Scope', 'Applies to all staff.'],
    ]);
  });

  it('detects numbered and ALL-CAPS headings in plain text (e.g. PDFs)', () => {
    const chunks = chunkDocument([
      {
        pageNumber: 1,
        text: '4. Hour-1 Bundle\nGive antibiotics.\nTERMINATION\nThirty days notice.',
      },
    ]);

    expect(chunks.map((c) => c.heading)).toEqual(['4. Hour-1 Bundle', 'TERMINATION']);
  });

  it('keeps chunks near the target size and never cuts a sentence', () => {
    const text = paragraph(1, 60);
    const chunks = chunkDocument([{ pageNumber: null, text }], {
      targetChars: 400,
      maxChars: 600,
      minChars: 100,
      overlapChars: 80,
    });

    expect(chunks.length).toBeGreaterThan(5);

    for (const chunk of chunks) {
      expect(chunk.content.length).toBeLessThanOrEqual(600);
      expect(chunk.content).toMatch(/^Sentence number \d+/);
      expect(chunk.content).toMatch(/detail\.$/);
    }
  });

  it('overlaps consecutive chunks with a contiguous tail of the previous one', () => {
    const chunks = chunkDocument([{ pageNumber: null, text: paragraph(1, 30) }], {
      targetChars: 400,
      maxChars: 600,
      minChars: 100,
      overlapChars: 80,
    });

    for (let i = 1; i < chunks.length; i++) {
      const firstSentence = chunks[i]!.content.match(/^.*?detail\./)![0];

      expect(chunks[i - 1]!.content.endsWith(firstSentence)).toBe(true);
    }
  });

  it('tracks pages and re-joins a sentence broken by a page break', () => {
    const chunks = chunkDocument([
      { pageNumber: 1, text: '2. Dosing\nGive 5 mg twice daily for patients with\nPage 1 of 2' },
      { pageNumber: 2, text: 'normal kidney function.\nPage 2 of 2' },
    ]);

    expect(chunks).toHaveLength(1);
    expect(chunks[0]).toMatchObject({
      heading: '2. Dosing',
      content: 'Give 5 mg twice daily for patients with normal kidney function.',
      pageStart: 1,
      pageEnd: 2,
    });
  });

  it('returns no chunks for documents without text', () => {
    expect(chunkDocument([{ pageNumber: 1, text: '  \n\nPage 1 of 1\n' }])).toEqual([]);
  });
});
