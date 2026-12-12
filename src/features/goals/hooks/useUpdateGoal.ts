import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateGoal } from '../api';
import type { UpdateGoalPayload } from '../types';
import { goalsQueryKey } from './useGoals';
import { archivedGoalsQueryKey } from './useArchivedGoals';

interface UpdateGoalVariables {
  id: number;
  payload: UpdateGoalPayload;
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateGoalVariables) => updateGoal(id, payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: goalsQueryKey }),
        queryClient.invalidateQueries({ queryKey: archivedGoalsQueryKey }),
      ]);
    },
  });
}
