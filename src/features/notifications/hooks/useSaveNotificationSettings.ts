import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveNotificationSettings } from '@/features/notifications/api';
import { notificationSettingsQueryKey } from './useNotificationSettings';

export function useSaveNotificationSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveNotificationSettings,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: notificationSettingsQueryKey,
      });
    },
  });
}
