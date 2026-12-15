import { useQuery } from '@tanstack/react-query';

import { getLocationPrayerSettings } from '@/shared/api/location-prayer';

export const locationPrayerSettingsQueryKey = ['location-prayer-settings'];

export function useLocationPrayerSettings() {
  return useQuery({
    queryKey: locationPrayerSettingsQueryKey,
    queryFn: getLocationPrayerSettings,
  });
}
