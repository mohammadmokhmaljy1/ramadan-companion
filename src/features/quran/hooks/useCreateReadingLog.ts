import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createReadingLog } from '../api';
import { quranPlanQueryKey } from './useQuranPlan';
import { quranReadingLogsQueryKey } from './useQuranReadingLogs';

export function useCreateReadingLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReadingLog,

    onSuccess: async (response) => {
      queryClient.setQueryData(quranPlanQueryKey, response.plan);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['today'],
        }),
        queryClient.invalidateQueries({
          queryKey: quranReadingLogsQueryKey,
        }),
      ]);
    },
  });
}
