import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAdminSeason } from '../api';
import type { SeasonPayload } from '../types';
import { adminDashboardQueryKey } from '../../dashboard/hooks/useAdminDashboard';
import { adminSeasonsQueryKey } from './useAdminSeasons';

interface UpdateAdminSeasonVariables {
  id: number;
  payload: SeasonPayload;
}

export function useUpdateAdminSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateAdminSeasonVariables) => updateAdminSeason(id, payload),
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
