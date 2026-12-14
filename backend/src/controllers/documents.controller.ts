import type { Request, Response } from 'express';
import { z } from 'zod';
import { DOCUMENT_STATUS_FILTERS, MIME_TYPES } from '../constants/documents';
import * as documentService from '../services/document.service';
import { HttpError } from '../utils/HttpError';
import { getRequestContext } from '../utils/requestContext';

export const listDocumentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((value) => value || undefined),
  status: z.enum(DOCUMENT_STATUS_FILTERS).optional(),
});

const idParamsSchema = z.object({ id: z.uuid('Document not found') });

function documentId(req: Request) {
  const parsed = idParamsSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new HttpError(404, 'Document not found', 'DOCUMENT_NOT_FOUND');
  }

  return parsed.data.id;
}

export async function list(req: Request, res: Response) {
  const { organization } = getRequestContext(req);

  res.json(
    await documentService.listDocuments(organization.id, listDocumentsQuerySchema.parse(req.query)),
  );
}

export async function stats(req: Request, res: Response) {
  const { organization } = getRequestContext(req);

  res.json({ stats: await documentService.getLibraryStats(organization.id) });
}

export async function upload(req: Request, res: Response) {
  const { user } = getRequestContext(req);
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];

  if (files.length === 0) {
    throw new HttpError(400, 'Choose at least one file to upload', 'NO_FILES');
  }

  const result = await documentService.uploadDocuments(user, files);

  if (result.documents.length === 0) {
    throw new HttpError(400, result.rejected[0]!.reason, 'UPLOAD_REJECTED', {
      rejected: result.rejected,
    });
  }

  res.status(201).json(result);
}

export async function get(req: Request, res: Response) {
  const { organization } = getRequestContext(req);

  res.json(await documentService.getDocument(organization.id, documentId(req)));
}

export async function file(req: Request, res: Response) {
  const { organization } = getRequestContext(req);
  const { document, data } = await documentService.getDocumentFile(
    organization.id,
    documentId(req),
  );
  // PDFs and text open in the browser for checking citations; DOCX downloads.
  const disposition = document.fileType === 'docx' ? 'attachment' : 'inline';

  res.setHeader('Content-Type', MIME_TYPES[document.fileType]);
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename*=UTF-8''${encodeURIComponent(document.filename)}`,
  );
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  );
  res.send(data);
}

export async function remove(req: Request, res: Response) {
  const { user } = getRequestContext(req);

  await documentService.deleteDocument(user, documentId(req));
  res.status(204).end();
}

export async function retry(req: Request, res: Response) {
  const { user } = getRequestContext(req);

  res.json({ document: await documentService.retryDocument(user, documentId(req)) });
}
