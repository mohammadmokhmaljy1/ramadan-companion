import { useQuery } from '@tanstack/react-query';

import { getAdminSeasons } from '../api';

export const adminSeasonsQueryKey = ['admin', 'seasons'] as const;

export function useAdminSeasons() {
  return useQuery({
    queryKey: adminSeasonsQueryKey,
    queryFn: getAdminSeasons,
  });
}
