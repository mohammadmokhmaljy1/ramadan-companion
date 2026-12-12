import { useQuery } from '@tanstack/react-query';

import { getGoals } from '../api';

export const archivedGoalsQueryKey = ['goals', 'archived'];

export function useArchivedGoals() {
  return useQuery({
    queryKey: archivedGoalsQueryKey,
    queryFn: () => getGoals(true),
  });
}
