import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveWorshipDay } from '../api';
import type { SaveWorshipDayPayload } from '../types';

import { worshipDayQueryKey } from './useWorshipDay';

export function useSaveWorshipDay() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveWorshipDayPayload) => saveWorshipDay(payload),

    onSuccess: async (worshipLog) => {
      queryClient.setQueryData(worshipDayQueryKey(worshipLog.ramadanDay), worshipLog);

      await queryClient.invalidateQueries({
        queryKey: ['today'],
      });
    },
  });
}
