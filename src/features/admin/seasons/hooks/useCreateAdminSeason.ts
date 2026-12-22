import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createAdminSeason } from '../api';
import { adminDashboardQueryKey } from '../../dashboard/hooks/useAdminDashboard';
import { adminSeasonsQueryKey } from './useAdminSeasons';

export function useCreateAdminSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminSeason,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: adminSeasonsQueryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: adminDashboardQueryKey,
        }),
      ]);
    },
  });
}
