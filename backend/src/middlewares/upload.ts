import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { env } from '../config/env';
import { MAX_FILES_PER_UPLOAD } from '../constants/documents';
import { HttpError } from '../utils/HttpError';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: MAX_FILES_PER_UPLOAD },
}).array('files', MAX_FILES_PER_UPLOAD);

export function uploadFiles(req: Request, res: Response, next: NextFunction) {
  upload(req, res, (err: unknown) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          new HttpError(413, `Files must be ${env.MAX_UPLOAD_MB} MB or smaller`, 'FILE_TOO_LARGE'),
        );
      }

      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(
          new HttpError(
            400,
            `Upload up to ${MAX_FILES_PER_UPLOAD} files at a time, in the "files" field`,
            'TOO_MANY_FILES',
          ),
        );
      }

      return next(new HttpError(400, err.message, 'UPLOAD_FAILED'));
    }

    next(err);
  });
}
