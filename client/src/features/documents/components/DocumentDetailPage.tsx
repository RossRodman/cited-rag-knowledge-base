'use client';

import { AlertTriangle, ArrowLeft, ExternalLink, LoaderCircle, Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { ApiError, type DocumentChunk, useDocument, useSession } from '@/api';
import { Button } from '@/components/ui/Button';
import { FullScreenLoader } from '@/components/ui/FullScreenLoader';
import { documentFileHref, Links } from '@/config/paths';
import { cn } from '@/lib/cn';
import { formatBytes, formatDate, formatPages, plural } from '@/lib/format';
import { canManageDocument, describeEmbeddingModel, isIndexing } from '../utils/documents';
import { DocumentActions } from './DocumentActions';
import { DocumentStatusBadge } from './DocumentStatusBadge';
import { FileTypeMark } from './FileTypeMark';

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlight(text: string, query: string): ReactNode {
  if (!query) {
    return text;
  }

  return text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi')).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="marker text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function DocumentDetailPage({ documentId }: { documentId: string }) {
  const { data: session } = useSession();
  const { data, isPending, error } = useDocument(documentId);
  const router = useRouter();
  const focusedPassage = useSearchParams().get('passage');
  const [query, setQuery] = useState('');

  const passages = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const chunks = data?.chunks ?? [];

    return needle
      ? chunks.filter((c) => `${c.heading ?? ''} ${c.content}`.toLowerCase().includes(needle))
      : chunks;
  }, [data?.chunks, query]);

  useEffect(() => {
    if (focusedPassage && data) {
      document
        .getElementById(`passage-${focusedPassage}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusedPassage, data]);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="py-16">
        <p className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">Not found</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight">
          This document isn’t in your library.
        </h1>
        <p className="mt-2 text-ink-soft">
          It may have been deleted, or it belongs to another organization.
        </p>
        <Link
          href={Links.documents.index}
          className="mt-6 inline-block text-sm text-accent hover:underline"
        >
          ← Back to documents
        </Link>
      </div>
    );
  }

  if (isPending || !session) {
    return <FullScreenLoader />;
  }

  if (!data) {
    return <p className="py-16 text-center text-sm text-danger">Couldn’t load this document.</p>;
  }

  const { document: doc, embeddingModel, chunks } = data;
  const model = describeEmbeddingModel(embeddingModel);
  const meta = [
    doc.fileType.toUpperCase(),
    doc.pageCount ? plural(doc.pageCount, 'page') : null,
    doc.status === 'ready' ? plural(doc.chunkCount, 'passage') : null,
    formatBytes(doc.sizeBytes),
  ].filter(Boolean);

  return (
    <div className="space-y-10">
      <Link
        href={Links.documents.index}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Documents
      </Link>

      <header className="animate-rise border-b border-line pb-8">
        <div className="flex items-start gap-5">
          <FileTypeMark type={doc.fileType} className="mt-1 hidden h-14 w-11 sm:inline-flex" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
                {meta.join(' · ')}
              </p>
              <DocumentStatusBadge status={doc.status} error={doc.error} />
            </div>
            <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
              {doc.title}
            </h1>
            <p className="mt-3 text-sm text-ink-soft">
              Added {doc.uploadedBy ? `by ${doc.uploadedBy.name} ` : ''}on{' '}
              {formatDate(doc.createdAt)}
              <span className="mx-2 text-line-strong">/</span>
              <span className="font-mono text-xs">{doc.filename}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={documentFileHref(doc.id)}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:block"
            >
              <Button variant="secondary" size="sm" tabIndex={-1}>
                <ExternalLink className="size-3.5" />
                Open original
              </Button>
            </a>
            <DocumentActions
              document={doc}
              canManage={canManageDocument(session, doc)}
              onDeleted={() => router.replace(Links.documents.index)}
              className="[&>a]:sm:hidden"
            />
          </div>
        </div>
      </header>

      {doc.status === 'failed' && (
        <div className="flex items-start gap-3 rounded-lg border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">This document couldn’t be indexed.</p>
            <p className="mt-0.5 opacity-90">{doc.error}</p>
          </div>
        </div>
      )}

      {isIndexing(doc) && (
        <div className="flex items-center gap-3 rounded-lg border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-accent">
          <LoaderCircle className="size-4 animate-spin" />
          Reading and indexing the file. Passages appear here when it’s done.
        </div>
      )}

      {doc.status === 'ready' && (
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
          <section aria-labelledby="passages-heading">
            <div className="flex flex-col gap-3 border-b border-ink pb-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="passages-heading" className="font-serif text-2xl tracking-tight">
                Indexed passages
                <span className="ml-2 font-mono text-xs text-muted">
                  {query ? `${passages.length} of ${chunks.length}` : chunks.length}
                </span>
              </h2>
              <div className="relative sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Find in passages"
                  aria-label="Find in passages"
                  className="h-8 w-full rounded-full border border-line-strong bg-surface pr-3 pl-8 text-sm placeholder:text-muted/80 focus:border-accent focus:ring-4 focus:ring-accent/12 focus:outline-none"
                />
              </div>
            </div>

            {passages.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink-soft">
                No passage contains “{query}”.
              </p>
            ) : (
              <ol className="divide-y divide-line">
                {passages.map((chunk) => (
                  <Passage
                    key={chunk.id}
                    chunk={chunk}
                    query={query.trim()}
                    focused={chunk.id === focusedPassage}
                  />
                ))}
              </ol>
            )}
          </section>

          <aside className="h-fit border-l-2 border-accent pl-5 lg:sticky lg:top-36">
            <p className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
              Margin note · How it was indexed
            </p>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              {[
                'Split at section headings, then at sentence boundaries, about 1,000 characters per passage.',
                'Neighbouring passages overlap by a sentence or two, so no fact is cut in half.',
                `Embedded as 384-dimension vectors${model ? ` with ${model}` : ''}, plus a full-text index for exact terms.`,
                'Answers can only cite passages listed here.',
              ].map((line, index) => (
                <li key={line} className="flex gap-3">
                  <span className="font-mono text-xs text-accent">{index + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
            {doc.processedAt && (
              <p className="mt-5 font-mono text-[11px] text-muted">
                Indexed {formatDate(doc.processedAt)}
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function Passage({
  chunk,
  query,
  focused,
}: {
  chunk: DocumentChunk;
  query: string;
  focused: boolean;
}) {
  const pages = formatPages(chunk.pageStart, chunk.pageEnd);

  return (
    <li
      id={`passage-${chunk.id}`}
      className={cn(
        'grid scroll-mt-40 gap-x-6 gap-y-2 py-6 sm:grid-cols-[72px_minmax(0,1fr)]',
        focused && '-mx-4 rounded-md bg-highlight/35 px-4 ring-1 ring-highlight',
      )}
    >
      <div className="flex gap-3 font-mono text-[11px] text-muted sm:flex-col sm:gap-1">
        <span className="text-accent">§ {String(chunk.index + 1).padStart(2, '0')}</span>
        {pages && <span>{pages}</span>}
      </div>
      <div className="min-w-0">
        {chunk.heading && (
          <p className="mb-1.5 text-xs font-medium tracking-wide text-ink-soft">
            {highlight(chunk.heading, query)}
          </p>
        )}
        <p className="text-[15px] leading-7 whitespace-pre-line">
          {highlight(chunk.content, query)}
        </p>
      </div>
    </li>
  );
}
