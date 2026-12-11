import { useQuery } from '@tanstack/react-query';

import { getGoals } from '../api';

export const goalsQueryKey = ['goals'];

export function useGoals() {
  return useQuery({
    queryKey: goalsQueryKey,
    queryFn: () => getGoals(),
  });
}
