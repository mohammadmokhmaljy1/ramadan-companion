import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveLocationPrayerSettings } from '@/shared/api/location-prayer';
import { locationPrayerSettingsQueryKey } from './useLocationPrayerSettings';

export function useSaveLocationPrayerSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveLocationPrayerSettings,
    onSuccess: async (settings) => {
      queryClient.setQueryData(locationPrayerSettingsQueryKey, settings);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['today'] }),
        queryClient.invalidateQueries({ queryKey: ['prayer-times'] }),
        queryClient.invalidateQueries({ queryKey: ['monthly-prayer-times'] }),
      ]);
    },
  });
}
