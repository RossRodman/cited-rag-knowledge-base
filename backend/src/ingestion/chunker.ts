import {
  CHUNK_MAX_CHARS,
  CHUNK_MIN_CHARS,
  CHUNK_OVERLAP_CHARS,
  CHUNK_TARGET_CHARS,
} from '../constants/documents';
import type { ParsedPage } from './parsers';

export interface Chunk {
  index: number;
  heading: string | null;
  content: string;
  pageStart: number | null;
  pageEnd: number | null;
}

interface Block {
  kind: 'heading' | 'text';
  text: string;
  pageStart: number | null;
  pageEnd: number | null;
}

interface Piece {
  text: string;
  pageStart: number | null;
  pageEnd: number | null;
  blockId: number;
}

export interface ChunkOptions {
  targetChars?: number;
  maxChars?: number;
  minChars?: number;
  overlapChars?: number;
}

const MARKDOWN_HEADING = /^#{1,6}\s+(.+?)\s*#*$/;
const NUMBERED_HEADING =
  /^((\d+(\.\d+)*\.?)|([IVX]+\.)|((section|article|part|schedule)\s+[\dIVX]+[.:]?))\s+\p{Lu}/iu;
const BULLET = /^([-*•▪]|\d+[.)])\s+/;
const PAGE_FOOTER = /^(page\s+\d+(\s+of\s+\d+)?|-\s*\d+\s*-|\d+)$/i;
const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' });

function isPlainTextHeading(line: string) {
  if (line.length > 80 || /[.,;:]$/.test(line) || line.split(/\s+/).length > 10) {
    return false;
  }

  const letters = line.replace(/[^\p{L}]/gu, '');
  const isAllCaps = letters.length >= 3 && letters === letters.toUpperCase();

  return NUMBERED_HEADING.test(line) || isAllCaps;
}

function normalizeWhitespace(text: string) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[\t\u00A0]/g, ' ')
    .replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2')
    .replace(/[ ]{2,}/g, ' ');
}

const SENTENCE_END = /[.!?:;)"”’]$/;

function toBlocks(pages: ParsedPage[]): Block[] {
  const blocks: Block[] = [];

  for (const { pageNumber, text } of pages) {
    let paragraph: string[] = [];
    let atPageStart = true;

    const flush = () => {
      const joined = paragraph.join(' ').trim();
      const previous = blocks.at(-1);

      paragraph = [];

      if (!joined) {
        return;
      }

      const continuesPrevious =
        atPageStart &&
        previous?.kind === 'text' &&
        !SENTENCE_END.test(previous.text) &&
        /^\p{Ll}/u.test(joined);

      atPageStart = false;

      if (continuesPrevious) {
        previous.text = `${previous.text} ${joined}`;
        previous.pageEnd = pageNumber;

        return;
      }

      blocks.push({ kind: 'text', text: joined, pageStart: pageNumber, pageEnd: pageNumber });
    };

    for (const rawLine of normalizeWhitespace(text).split('\n')) {
      const line = rawLine.trim();
      const markdownHeading = line.match(MARKDOWN_HEADING);

      if (!line) {
        flush();
      } else if (PAGE_FOOTER.test(line)) {
        continue;
      } else if (markdownHeading?.[1] || isPlainTextHeading(line)) {
        flush();
        atPageStart = false;
        blocks.push({
          kind: 'heading',
          text: markdownHeading?.[1] ?? line,
          pageStart: pageNumber,
          pageEnd: pageNumber,
        });
      } else if (BULLET.test(line)) {
        flush();
        atPageStart = false;
        paragraph.push(line);
      } else {
        paragraph.push(line);
      }
    }

    flush();
  }

  return blocks;
}

function splitSentences(text: string) {
  return Array.from(segmenter.segment(text), (s) => s.segment.trim()).filter(Boolean);
}

function splitByWords(text: string, maxChars: number) {
  const parts: string[] = [];
  let current = '';

  for (const word of text.split(/\s+/)) {
    if (current && current.length + word.length + 1 > maxChars) {
      parts.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }

  if (current) {
    parts.push(current);
  }

  return parts;
}

function joinPieces(pieces: Piece[]) {
  return pieces
    .map((piece, i) => {
      const previous = pieces[i - 1];

      if (!previous) {
        return piece.text;
      }

      return (previous.blockId === piece.blockId ? ' ' : '\n\n') + piece.text;
    })
    .join('');
}

function pageRange(pieces: Piece[]) {
  const pages = pieces
    .flatMap((p) => [p.pageStart, p.pageEnd])
    .filter((p): p is number => p !== null);

  return pages.length
    ? { pageStart: Math.min(...pages), pageEnd: Math.max(...pages) }
    : { pageStart: null, pageEnd: null };
}

export function chunkDocument(pages: ParsedPage[], options: ChunkOptions = {}): Chunk[] {
  const {
    targetChars = CHUNK_TARGET_CHARS,
    maxChars = CHUNK_MAX_CHARS,
    minChars = CHUNK_MIN_CHARS,
    overlapChars = CHUNK_OVERLAP_CHARS,
  } = options;

  const chunks: Chunk[] = [];
  let heading: string | null = null;
  let pieces: Piece[] = [];
  let size = 0;
  let overlapCount = 0;

  const emit = () => {
    if (pieces.length > overlapCount) {
      chunks.push({
        index: chunks.length,
        heading,
        content: joinPieces(pieces),
        ...pageRange(pieces),
      });
    }
  };

  const startFresh = () => {
    pieces = [];
    size = 0;
    overlapCount = 0;
  };

  const startWithOverlap = () => {
    const tail = pieces.flatMap((piece) =>
      splitSentences(piece.text).map((sentence) => ({ ...piece, text: sentence })),
    );
    const carried: Piece[] = [];
    let carriedSize = 0;

    for (let i = tail.length - 1; i >= 0; i--) {
      const sentence = tail[i]!;

      if (carriedSize + sentence.text.length > overlapChars) {
        break;
      }

      carried.unshift(sentence);
      carriedSize += sentence.text.length + 1;
    }

    pieces = carried;
    size = carriedSize;
    overlapCount = carried.length;
  };

  const overlapSize = () =>
    pieces.slice(0, overlapCount).reduce((total, piece) => total + piece.text.length + 1, 0);

  const add = (piece: Piece) => {
    if (size + piece.text.length > targetChars && size - overlapSize() >= minChars) {
      emit();
      startWithOverlap();
    }

    pieces.push(piece);
    size += piece.text.length + 1;
  };

  toBlocks(pages).forEach((block, blockId) => {
    if (block.kind === 'heading') {
      emit();
      startFresh();
      heading = block.text.slice(0, 300);

      return;
    }

    const units =
      block.text.length <= maxChars
        ? [block.text]
        : splitSentences(block.text).flatMap((sentence) =>
            sentence.length <= maxChars ? [sentence] : splitByWords(sentence, maxChars),
          );

    for (const text of units) {
      add({ text, pageStart: block.pageStart, pageEnd: block.pageEnd, blockId });
    }
  });

  emit();

  return chunks;
}
