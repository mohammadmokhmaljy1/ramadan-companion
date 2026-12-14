import { useQueries } from '@tanstack/react-query';

import { getWorshipDay } from '@/features/worship/api';
import { worshipDayQueryKey } from '@/features/worship/hooks/useWorshipDay';

export function useReportWorshipDays(fromDay: number, toDay: number) {
  const days = Array.from(
    { length: Math.max(0, toDay - fromDay + 1) },
    (_, index) => fromDay + index,
  );

  return useQueries({
    queries: days.map((day) => ({
      queryKey: worshipDayQueryKey(day),
      queryFn: () => getWorshipDay(day),
      enabled: day >= 1 && day <= 30,
    })),
  });
}
