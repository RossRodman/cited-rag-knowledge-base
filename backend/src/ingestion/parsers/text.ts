import type { ParsedDocument } from './types';

export function parseText(buffer: Buffer, { markdown }: { markdown: boolean }): ParsedDocument {
  const text = buffer.toString('utf8').replace(/^\uFEFF/, '');
  const title = markdown ? (text.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? null) : null;

  return { title, pageCount: null, pages: [{ pageNumber: null, text }] };
}
