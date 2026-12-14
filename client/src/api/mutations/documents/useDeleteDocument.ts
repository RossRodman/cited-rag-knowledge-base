import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../apiClient';
import { apiPaths } from '../../apiPaths';
import { queryKeys } from '../../queryKeys';

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (documentId: string) =>
      apiClient.delete<void>(apiPaths.documents.remove(documentId)),
    onSuccess: (_data, documentId) => {
      queryClient.removeQueries({ queryKey: queryKeys.documents.detail(documentId) });

      return queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}
