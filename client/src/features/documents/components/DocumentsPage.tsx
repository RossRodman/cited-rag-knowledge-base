'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type DocumentStatusFilter, useDocuments, useSession } from '@/api';
import { Pagination } from '@/components/ui/Pagination';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { cn } from '@/lib/cn';
import { useDocumentsFilters } from '../hooks/useDocumentsFilters';
import { DocumentsTable } from './DocumentsTable';
import { LibraryStatsStrip } from './LibraryStatsStrip';
import { UploadDropzone } from './UploadDropzone';

const PAGE_SIZE = 20;

const TABS: { value: DocumentStatusFilter | null; label: string }[] = [
  { value: null, label: 'All' },
  { value: 'ready', label: 'Indexed' },
  { value: 'indexing', label: 'Indexing' },
  { value: 'failed', label: 'Failed' },
];

export function DocumentsPage() {
  const { data: session } = useSession();
  const { filters, update } = useDocumentsFilters();
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(searchInput, 300);
  const { data, isPending, isError, isPlaceholderData } = useDocuments({
    page: filters.page,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    status: filters.status,
  });

  useEffect(() => {
    if (debouncedSearch.trim() !== filters.search) {
      update({ search: debouncedSearch });
    }
    // Only react to the debounced input, not to URL changes it caused.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  if (!session) {
    return null;
  }

  const stats = data?.stats;
  const counts: Record<string, number | undefined> = {
    all: stats?.documents,
    ready: stats?.ready,
    indexing: stats?.inProgress,
    failed: stats?.failed,
  };
  const libraryIsEmpty = stats?.documents === 0;

  return (
    <div className="space-y-10">
      <header className="animate-rise">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-3 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
          <span>Library</span>
          <span aria-hidden="true">—</span>
          <span>{session.organization.name}</span>
        </div>
        <h1 className="mt-8 font-serif text-5xl tracking-tight sm:text-6xl">Documents</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Everything Cited is allowed to quote. Each file is split into passages, embedded and
          indexed — searchable only inside {session.organization.name}.
        </p>
      </header>

      <LibraryStatsStrip stats={stats} className="animate-rise [animation-delay:60ms]" />

      <div className="animate-rise [animation-delay:120ms]">
        <UploadDropzone />
      </div>

      {!libraryIsEmpty && (
        <section className="animate-rise space-y-5 [animation-delay:180ms]">
          <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-end sm:justify-between">
            <nav className="-mb-px flex gap-5 overflow-x-auto" aria-label="Filter by status">
              {TABS.map(({ value, label }) => {
                const active = (filters.status ?? null) === value;
                const count = counts[value ?? 'all'];

                return (
                  <button
                    key={label}
                    onClick={() => update({ status: value })}
                    aria-pressed={active}
                    className={cn(
                      'relative shrink-0 pb-2 text-sm transition-colors',
                      active ? 'font-medium text-ink' : 'text-ink-soft hover:text-ink',
                    )}
                  >
                    {label}
                    {count !== undefined && (
                      <span className="ml-1.5 font-mono text-[11px] text-muted">{count}</span>
                    )}
                    {active && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" />}
                  </button>
                );
              })}
            </nav>

            <div className="relative sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search titles and file names"
                aria-label="Search documents"
                className="h-9 w-full rounded-full border border-line-strong bg-surface pr-9 pl-9 text-sm placeholder:text-muted/80 focus:border-accent focus:ring-4 focus:ring-accent/12 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted hover:text-ink"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {isError ? (
            <p className="py-10 text-center text-sm text-danger">Couldn’t load documents.</p>
          ) : isPending ? (
            <div className="space-y-3 border-t border-ink pt-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3.5">
                  <div className="h-10 w-8 animate-ink rounded-[3px] bg-sunken" />
                  <div className="h-3.5 w-72 animate-ink rounded bg-sunken" />
                </div>
              ))}
            </div>
          ) : data.documents.length === 0 ? (
            <div className="border-t border-ink py-14 text-center">
              <p className="font-serif text-2xl tracking-tight">Nothing on this shelf.</p>
              <p className="mt-1 text-sm text-ink-soft">
                {filters.search
                  ? `No documents match “${filters.search}”.`
                  : 'No documents have this status.'}
              </p>
            </div>
          ) : (
            <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
              <DocumentsTable documents={data.documents} session={session} />
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                onChange={(page) => update({ page })}
                className="mt-6"
              />
            </div>
          )}
        </section>
      )}

      {libraryIsEmpty && (
        <div className="py-6 text-center">
          <p className="font-serif text-3xl tracking-tight">The shelves are empty.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            Upload a protocol, policy or contract above. Once it’s indexed, every answer about it
            will cite the exact passage.
          </p>
        </div>
      )}
    </div>
  );
}
