import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAdminReminderType } from '../api';
import type { UpdateAdminReminderTypePayload } from '../types';
import { adminReminderTypesQueryKey } from './useAdminReminderTypes';

interface UpdateAdminReminderTypeVariables {
  id: number;
  payload: UpdateAdminReminderTypePayload;
}

export function useUpdateAdminReminderType() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: UpdateAdminReminderTypeVariables) =>
      updateAdminReminderType(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: adminReminderTypesQueryKey,
      });
    },
  });
}
