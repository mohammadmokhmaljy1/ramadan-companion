import { useMutation, useQueryClient } from '@tanstack/react-query';

import { deleteGoal } from '../api';
import { goalsQueryKey } from './useGoals';

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteGoal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: goalsQueryKey });
    },
  });
}
