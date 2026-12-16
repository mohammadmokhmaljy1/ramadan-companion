import { useQuery } from '@tanstack/react-query';

import { getNotificationSettings, getReminderTypes } from '@/features/notifications/api';

export const notificationSettingsQueryKey = ['notification-settings'];

export function useNotificationSettings() {
  return useQuery({
    queryKey: notificationSettingsQueryKey,
    queryFn: async () => {
      const [reminderTypes, settings] = await Promise.all([
        getReminderTypes(),
        getNotificationSettings(),
      ]);

      return {
        reminderTypes,
        settings,
      };
    },
  });
}
