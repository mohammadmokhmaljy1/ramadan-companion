import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteQuranReadingLog } from '../api';
import { quranPlanQueryKey } from './useQuranPlan';
import { quranReadingLogsQueryKey } from './useQuranReadingLogs';

export function useDeleteQuranReadingLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteQuranReadingLog,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: quranPlanQueryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: quranReadingLogsQueryKey,
        }),
      ]);
    },
  });
}
