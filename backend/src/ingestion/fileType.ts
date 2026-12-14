import path from 'node:path';
import type { DocumentFileType } from '../constants/documents';

const EXTENSIONS: Record<string, DocumentFileType> = {
  '.pdf': 'pdf',
  '.docx': 'docx',
  '.txt': 'txt',
  '.md': 'md',
  '.markdown': 'md',
};

const PDF_MAGIC = Buffer.from('%PDF-');
const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

function looksLikeText(buffer: Buffer) {
  const sample = buffer.subarray(0, 4096);

  // NUL bytes don't appear in text but are everywhere in binaries.
  if (sample.includes(0)) {
    return false;
  }

  try {
    // `stream: true` tolerates a multi-byte character cut off at the end of the sample.
    new TextDecoder('utf-8', { fatal: true }).decode(sample, { stream: true });

    return true;
  } catch {
    return false;
  }
}

export function detectFileType(filename: string, buffer: Buffer): DocumentFileType | null {
  const type = EXTENSIONS[path.extname(filename).toLowerCase()];

  switch (type) {
    case 'pdf':
      return buffer.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC) ? type : null;
    case 'docx':
      return buffer.subarray(0, ZIP_MAGIC.length).equals(ZIP_MAGIC) ? type : null;
    case 'txt':
    case 'md':
      return looksLikeText(buffer) ? type : null;
    default:
      return null;
  }
}
