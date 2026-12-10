import { useQuery } from '@tanstack/react-query';

import { getWorshipDays } from '../api';

export const worshipDaysQueryKey = ['worship-days'];

export function useWorshipDays() {
  return useQuery({
    queryKey: worshipDaysQueryKey,
    queryFn: getWorshipDays,
  });
}
