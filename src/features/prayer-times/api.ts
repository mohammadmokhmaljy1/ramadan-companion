import { apiGet } from '@/shared/api/api-helpers';

import type { PrayerTimes, PrayerTimesSettings } from './types';

export function getPrayerTimes(date: string): Promise<PrayerTimes> {
  return apiGet<PrayerTimes>('/me/prayer-times', {
    params: { date },
  });
}

export function getMonthlyPrayerTimes(
  year: number,
  month: number,
): Promise<PrayerTimes[]> {
  return apiGet<PrayerTimes[]>('/me/prayer-times/month', {
    params: { year, month },
  });
}

export function getPrayerTimesSettings(): Promise<PrayerTimesSettings> {
  return apiGet<PrayerTimesSettings>('/me/settings');
}
