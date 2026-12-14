import type { ParsedDocument } from './types';

export async function parsePdf(buffer: Buffer): Promise<ParsedDocument> {
  // unpdf is ESM-only; a dynamic import keeps the backend CommonJS.
  const { extractText, getDocumentProxy, getMeta } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const [{ totalPages, text }, meta] = await Promise.all([
    extractText(pdf, { mergePages: false }),
    getMeta(pdf).catch(() => null),
  ]);
  const info = meta?.info as { Title?: unknown } | undefined;
  const title = typeof info?.Title === 'string' && info.Title.trim() ? info.Title.trim() : null;

  return {
    title,
    pageCount: totalPages,
    pages: text.map((pageText, index) => ({ pageNumber: index + 1, text: pageText })),
  };
}
