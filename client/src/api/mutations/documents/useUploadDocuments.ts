import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../apiClient';
import { apiPaths } from '../../apiPaths';
import { queryKeys } from '../../queryKeys';
import type { UploadDocumentsResponse } from '../../types';

export function useUploadDocuments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: File[]) => {
      const form = new FormData();

      files.forEach((file) => form.append('files', file));

      return apiClient.upload<UploadDocumentsResponse>(apiPaths.documents.upload(), form);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.documents.all }),
  });
}
