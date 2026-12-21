import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createAdminReminderType } from '../api';
import { adminReminderTypesQueryKey } from './useAdminReminderTypes';

export function useCreateAdminReminderType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminReminderType,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminReminderTypesQueryKey,
      });
    },
  });
}
