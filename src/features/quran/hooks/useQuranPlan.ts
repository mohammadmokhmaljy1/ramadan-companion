import { useQuery } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-error';

import { getQuranPlan } from '../api';

export const quranPlanQueryKey = ['quran-plan'];

export function useQuranPlan() {
  return useQuery({
    queryKey: quranPlanQueryKey,

    queryFn: async () => {
      try {
        return await getQuranPlan();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null;
        }

        throw error;
      }
    },

    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }

      return failureCount < 2;
    },
  });
}
