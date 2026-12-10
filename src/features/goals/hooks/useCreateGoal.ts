import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createGoal } from '../api';
import type { CreateGoalPayload } from '../types';
import { goalsQueryKey } from './useGoals';

export function useCreateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateGoalPayload) => createGoal(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: goalsQueryKey });
    },
  });
}
