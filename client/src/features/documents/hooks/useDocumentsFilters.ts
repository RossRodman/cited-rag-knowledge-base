'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import type { DocumentStatusFilter } from '@/api';

const STATUSES: DocumentStatusFilter[] = ['ready', 'indexing', 'failed'];

export function useDocumentsFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(() => {
    const status = searchParams.get('status') as DocumentStatusFilter | null;
    const page = Number(searchParams.get('page'));

    return {
      search: searchParams.get('q') ?? '',
      status: status && STATUSES.includes(status) ? status : undefined,
      page: Number.isInteger(page) && page > 0 ? page : 1,
    };
  }, [searchParams]);

  const update = useCallback(
    (changes: { search?: string; status?: DocumentStatusFilter | null; page?: number }) => {
      const params = new URLSearchParams(searchParams.toString());
      const set = (key: string, value: string | null | undefined) =>
        value ? params.set(key, value) : params.delete(key);

      if (changes.search !== undefined) {
        set('q', changes.search.trim());
      }

      if (changes.status !== undefined) {
        set('status', changes.status);
      }

      set('page', changes.page && changes.page > 1 ? String(changes.page) : null);

      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { filters, update };
}
