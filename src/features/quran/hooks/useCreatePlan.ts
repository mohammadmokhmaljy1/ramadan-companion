import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-error';

import { createQuranPlan } from '../api';
import { quranPlanQueryKey } from './useQuranPlan';

export function useCreatePlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createQuranPlan,

    onSuccess: (plan) => {
      queryClient.setQueryData(quranPlanQueryKey, plan);
    },

    onError: async (error) => {
      if (error instanceof ApiError && error.status === 409 && error.code === 'PLAN_EXISTS') {
        await queryClient.invalidateQueries({
          queryKey: quranPlanQueryKey,
        });
      }
    },
  });
}
