import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from '../../apiClient';
import { apiPaths } from '../../apiPaths';
import { queryKeys } from '../../queryKeys';
import type { DocumentsListParams, DocumentsListResponse } from '../../types';

export function useDocuments(params: DocumentsListParams) {
  return useQuery({
    queryKey: queryKeys.documents.list(params),
    queryFn: () => apiClient.get<DocumentsListResponse>(apiPaths.documents.list(), { ...params }),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => (query.state.data?.stats.inProgress ? 2000 : false),
  });
}
