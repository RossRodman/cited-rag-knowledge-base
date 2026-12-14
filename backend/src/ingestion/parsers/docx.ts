import mammoth from 'mammoth';
import type { ParsedDocument } from './types';

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

function decodeEntities(text: string) {
  return text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity);
}

function htmlToText(html: string) {
  return decodeEntities(
    html
      .replace(/<h([1-6])[^>]*>(.*?)<\/h\1>/gi, (_m, level: string, text: string) => {
        return `\n\n${'#'.repeat(Number(level))} ${text}\n\n`;
      })
      .replace(/<li[^>]*>/gi, '\n- ')
      .replace(/<\/(p|li|tr|table|ul|ol)>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  );
}

export async function parseDocx(buffer: Buffer): Promise<ParsedDocument> {
  const { value: html } = await mammoth.convertToHtml({ buffer });
  const text = htmlToText(html);
  const title = text.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? null;

  return { title, pageCount: null, pages: [{ pageNumber: null, text }] };
}
