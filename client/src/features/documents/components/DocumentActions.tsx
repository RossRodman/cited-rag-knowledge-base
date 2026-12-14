'use client';

import { ExternalLink, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { type LibraryDocument, useDeleteDocument, useRetryDocument } from '@/api';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { documentFileHref } from '@/config/paths';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/getErrorMessage';

interface DocumentActionsProps {
  document: LibraryDocument;
  canManage: boolean;
  onDeleted?: () => void;
  className?: string;
}

const iconButton =
  'grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-sunken hover:text-ink disabled:opacity-40';

export function DocumentActions({
  document,
  canManage,
  onDeleted,
  className,
}: DocumentActionsProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const remove = useDeleteDocument();
  const retry = useRetryDocument();

  return (
    <div className={cn('flex items-center justify-end gap-0.5', className)}>
      <a
        href={documentFileHref(document.id)}
        target="_blank"
        rel="noreferrer"
        className={iconButton}
        aria-label={`Open original ${document.filename}`}
        title="Open original"
      >
        <ExternalLink className="size-4" />
      </a>

      {canManage && document.status === 'failed' && (
        <button
          className={iconButton}
          aria-label="Retry indexing"
          title="Retry indexing"
          disabled={retry.isPending}
          onClick={() =>
            retry.mutate(document.id, {
              onError: (error) => toast.error(getErrorMessage(error)),
            })
          }
        >
          <RotateCcw className={cn('size-4', retry.isPending && 'animate-spin')} />
        </button>
      )}

      {canManage && (
        <button
          className={cn(iconButton, 'hover:text-danger')}
          aria-label={`Delete ${document.title}`}
          title="Delete"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 className="size-4" />
        </button>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this document?"
        description={`“${document.title}” and all ${document.chunkCount} indexed passages will be removed. Answers will no longer cite it.`}
        confirmLabel="Delete document"
        tone="danger"
        loading={remove.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() =>
          remove.mutate(document.id, {
            onSuccess: () => {
              toast.success('Document deleted', { description: document.title });
              onDeleted?.();
            },
            onError: (error) => toast.error(getErrorMessage(error)),
            onSettled: () => setConfirmDelete(false),
          })
        }
      />
    </div>
  );
}
