import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../apiClient';
import { apiPaths } from '../../apiPaths';
import { queryKeys } from '../../queryKeys';
import type { LibraryStats } from '../../types';

export function useLibraryStats() {
  return useQuery({
    queryKey: queryKeys.documents.stats(),
    queryFn: () => apiClient.get<{ stats: LibraryStats }>(apiPaths.documents.stats()),
    select: (data) => data.stats,
    refetchInterval: (query) => (query.state.data?.stats.inProgress ? 3000 : false),
  });
}
