import { Router } from 'express';
import * as documents from '../controllers/documents.controller';
import { requireAuth } from '../middlewares/auth';
import { uploadFiles } from '../middlewares/upload';

export const documentsRouter = Router();

documentsRouter.use(requireAuth);
documentsRouter.get('/', documents.list);
documentsRouter.get('/stats', documents.stats);
documentsRouter.post('/', uploadFiles, documents.upload);
documentsRouter.get('/:id', documents.get);
documentsRouter.get('/:id/file', documents.file);
documentsRouter.post('/:id/retry', documents.retry);
documentsRouter.delete('/:id', documents.remove);
