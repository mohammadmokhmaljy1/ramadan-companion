import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteAdminSeason } from '../api';
import { adminDashboardQueryKey } from '../../dashboard/hooks/useAdminDashboard';
import { adminSeasonsQueryKey } from './useAdminSeasons';

export function useDeleteAdminSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminSeason,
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
