import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateQuranPlan } from '../api';
import { quranPlanQueryKey } from './useQuranPlan';

export function useUpdateQuranPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateQuranPlan,

    onSuccess: (plan) => {
      queryClient.setQueryData(quranPlanQueryKey, plan);
    },
  });
}
