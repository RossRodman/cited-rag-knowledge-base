export type DocumentFileType = 'pdf' | 'docx' | 'txt' | 'md';

export type DocumentStatus = 'queued' | 'processing' | 'ready' | 'failed';

export interface LibraryDocument {
  id: string;
  title: string;
  filename: string;
  fileType: DocumentFileType;
  sizeBytes: number;
  status: DocumentStatus;
  error: string | null;
  pageCount: number | null;
  chunkCount: number;
  uploadedBy: { id: string; name: string } | null;
  createdAt: string;
  processedAt: string | null;
}

export interface DocumentChunk {
  id: string;
  index: number;
  heading: string | null;
  content: string;
  pageStart: number | null;
  pageEnd: number | null;
}

export interface LibraryStats {
  documents: number;
  ready: number;
  inProgress: number;
  failed: number;
  chunks: number;
  pages: number;
}

export type DocumentStatusFilter = 'ready' | 'indexing' | 'failed';

export interface DocumentsListParams {
  page: number;
  limit: number;
  search?: string;
  status?: DocumentStatusFilter;
}

export interface DocumentsListResponse {
  documents: LibraryDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: LibraryStats;
}

export interface DocumentDetailResponse {
  document: LibraryDocument;
  embeddingModel: string | null;
  chunks: DocumentChunk[];
}

export interface UploadRejection {
  filename: string;
  reason: string;
}

export interface UploadDocumentsResponse {
  documents: LibraryDocument[];
  rejected: UploadRejection[];
}
