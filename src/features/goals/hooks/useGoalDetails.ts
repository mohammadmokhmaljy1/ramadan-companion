import { useQuery } from '@tanstack/react-query';

import { getGoalDetails } from '../api';

export const goalDetailsQueryKey = (id: number) => ['goals', 'details', id];

export function useGoalDetails(id: number) {
  return useQuery({
    queryKey: goalDetailsQueryKey(id),
    queryFn: () => getGoalDetails(id),
    enabled: id > 0,
  });
}
