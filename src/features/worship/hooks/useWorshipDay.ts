import { useQuery } from '@tanstack/react-query';

import { getWorshipDay } from '../api';

export const worshipDayQueryKey = (day: number) => ['worship-day', day];

export function useWorshipDay(day: number) {
  return useQuery({
    queryKey: worshipDayQueryKey(day),
    queryFn: () => getWorshipDay(day),
    enabled: day >= 1 && day <= 30,
  });
}
