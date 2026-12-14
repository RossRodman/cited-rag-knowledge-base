import type { LibraryDocument, Session } from '@/api';

export const ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.md'];
export const MAX_UPLOAD_MB = 20;
export const MAX_FILES_PER_UPLOAD = 10;

export function canManageDocument(session: Session, document: LibraryDocument) {
  return session.user.role === 'admin' || document.uploadedBy?.id === session.user.id;
}

export function isIndexing(document: Pick<LibraryDocument, 'status'>) {
  return document.status === 'queued' || document.status === 'processing';
}

export function describeEmbeddingModel(model: string | null) {
  if (!model) {
    return null;
  }

  const [provider, name = ''] = model.split(':');
  const shortName = name.split('/').pop()!.replace(/@\d+$/, '');

  return provider === 'openai' ? `${shortName} (OpenAI)` : `${shortName} (${provider})`;
}
