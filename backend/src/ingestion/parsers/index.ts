import type { DocumentFileType } from '../../constants/documents';
import { parseDocx } from './docx';
import { parsePdf } from './pdf';
import { parseText } from './text';
import type { ParsedDocument } from './types';

export function parseDocument(buffer: Buffer, fileType: DocumentFileType): Promise<ParsedDocument> {
  switch (fileType) {
    case 'pdf':
      return parsePdf(buffer);
    case 'docx':
      return parseDocx(buffer);
    case 'md':
      return Promise.resolve(parseText(buffer, { markdown: true }));
    case 'txt':
      return Promise.resolve(parseText(buffer, { markdown: false }));
  }
}

export type { ParsedDocument, ParsedPage } from './types';
