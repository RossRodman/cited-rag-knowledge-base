'use client';

import { FileUp, LoaderCircle } from 'lucide-react';
import { type DragEvent, useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ApiError, type UploadRejection, useUploadDocuments } from '@/api';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import { getErrorMessage } from '@/lib/getErrorMessage';
import { ACCEPTED_EXTENSIONS, MAX_FILES_PER_UPLOAD, MAX_UPLOAD_MB } from '../utils/documents';

function reportRejected(rejected: UploadRejection[]) {
  for (const { filename, reason } of rejected) {
    toast.error(filename, { description: reason });
  }
}

export function UploadDropzone() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadDocuments();

  const send = (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);

    if (files.length === 0) {
      return;
    }

    if (files.length > MAX_FILES_PER_UPLOAD) {
      toast.error(`Upload up to ${MAX_FILES_PER_UPLOAD} files at a time.`);

      return;
    }

    upload.mutate(files, {
      onSuccess: ({ documents, rejected }) => {
        toast.success(`${plural(documents.length, 'document')} added`, {
          description: 'Indexing has started. Passages become searchable in a few seconds.',
        });
        reportRejected(rejected);
      },
      onError: (error) => {
        const rejected = error instanceof ApiError ? error.details?.rejected : undefined;

        if (Array.isArray(rejected) && rejected.length > 0) {
          reportRejected(rejected as UploadRejection[]);
        } else {
          toast.error('Upload failed', { description: getErrorMessage(error) });
        }
      },
    });

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    send(event.dataTransfer.files);
  };

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        'group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-9 text-center transition-colors',
        dragging
          ? 'border-accent bg-accent-soft/60'
          : 'border-line-strong bg-surface/60 hover:border-ink/40 hover:bg-surface',
        upload.isPending && 'pointer-events-none',
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS.join(',')}
        className="sr-only"
        onChange={(event) => send(event.target.files)}
        disabled={upload.isPending}
      />

      <span
        className={cn(
          'grid size-11 place-items-center rounded-full border border-line-strong bg-paper transition-transform',
          dragging
            ? 'scale-110 border-accent text-accent'
            : 'text-ink-soft group-hover:-translate-y-0.5',
        )}
      >
        {upload.isPending ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : (
          <FileUp className="size-5" />
        )}
      </span>

      <p className="font-serif text-xl tracking-tight">
        {upload.isPending
          ? 'Uploading…'
          : dragging
            ? 'Release to add to the library'
            : 'Drop files here to add them to the library'}
      </p>
      <p className="text-sm text-ink-soft">
        or{' '}
        <span className="font-medium text-accent underline-offset-4 group-hover:underline">
          browse
        </span>{' '}
        your computer
      </p>
      <p className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
        PDF · DOCX · TXT · MD — up to {MAX_UPLOAD_MB} MB each, {MAX_FILES_PER_UPLOAD} at a time
      </p>
    </label>
  );
}
