'use client';

import Link from 'next/link';
import type { LibraryDocument, Session } from '@/api';
import { documentHref } from '@/config/paths';
import { formatBytes, formatDate, formatNumber } from '@/lib/format';
import { canManageDocument } from '../utils/documents';
import { DocumentActions } from './DocumentActions';
import { DocumentStatusBadge } from './DocumentStatusBadge';
import { FileTypeMark } from './FileTypeMark';

interface DocumentsTableProps {
  documents: LibraryDocument[];
  session: Session;
}

const th = 'pb-2.5 font-mono text-[10px] font-normal tracking-[0.12em] text-muted uppercase';

export function DocumentsTable({ documents, session }: DocumentsTableProps) {
  return (
    <table className="w-full border-collapse text-left">
      <thead className="border-b border-ink">
        <tr>
          <th className={th}>Document</th>
          <th className={`${th} hidden text-right md:table-cell`}>Passages</th>
          <th className={`${th} hidden text-right md:table-cell`}>Pages</th>
          <th className={`${th} hidden text-right lg:table-cell`}>Size</th>
          <th className={`${th} hidden pl-8 lg:table-cell`}>Added</th>
          <th className={`${th} hidden sm:table-cell`}>Status</th>
          <th className={th}>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {documents.map((document) => (
          <tr key={document.id} className="group transition-colors hover:bg-surface">
            <td className="py-3.5 pr-4">
              <div className="flex items-center gap-3.5">
                <FileTypeMark type={document.fileType} />
                <div className="min-w-0">
                  <Link
                    href={documentHref(document.id)}
                    className="line-clamp-1 font-medium decoration-line-strong underline-offset-4 hover:underline"
                  >
                    {document.title}
                  </Link>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                    {document.filename}
                  </p>
                  <div className="mt-1.5 sm:hidden">
                    <DocumentStatusBadge status={document.status} error={document.error} />
                  </div>
                </div>
              </div>
            </td>
            <td className="hidden py-3.5 text-right font-mono text-sm tabular-nums md:table-cell">
              {document.status === 'ready' ? formatNumber(document.chunkCount) : '—'}
            </td>
            <td className="hidden py-3.5 text-right font-mono text-sm text-ink-soft tabular-nums md:table-cell">
              {document.pageCount ?? '—'}
            </td>
            <td className="hidden py-3.5 text-right font-mono text-sm text-ink-soft tabular-nums lg:table-cell">
              {formatBytes(document.sizeBytes)}
            </td>
            <td className="hidden py-3.5 pl-8 text-sm lg:table-cell">
              <p className="text-ink-soft">{formatDate(document.createdAt)}</p>
              {document.uploadedBy && (
                <p className="truncate text-xs text-muted">{document.uploadedBy.name}</p>
              )}
            </td>
            <td className="hidden py-3.5 sm:table-cell">
              <DocumentStatusBadge status={document.status} error={document.error} />
            </td>
            <td className="py-3.5 pl-2">
              <DocumentActions
                document={document}
                canManage={canManageDocument(session, document)}
                className="opacity-100 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
