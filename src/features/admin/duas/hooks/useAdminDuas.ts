import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getAdminDuas } from '../api';

export const adminDuasQueryKey = (search: string) => ['admin', 'duas', search] as const;

export function useAdminDuas(search: string) {
  return useQuery({
    queryKey: adminDuasQueryKey(search),
    queryFn: () => getAdminDuas(search),
    placeholderData: keepPreviousData,
  });
}
