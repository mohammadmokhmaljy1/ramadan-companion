import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import {
  getMonthlyPrayerTimes,
  getPrayerTimes,
} from '@/features/prayer-times/api';

function usePrayerTimesLanguage() {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage ?? i18n.language ?? 'ar';

  return currentLanguage.startsWith('en') ? 'en' : 'ar';
}

export function usePrayerTimes(date: string) {
  const lang = usePrayerTimesLanguage();

  return useQuery({
    queryKey: ['prayer-times', date, lang],
    queryFn: () => getPrayerTimes(date),
    enabled: Boolean(date),
  });
}

export function useMonthlyPrayerTimes(
  year: number,
  month: number,
  enabled = true,
) {
  const lang = usePrayerTimesLanguage();

  return useQuery({
    queryKey: ['monthly-prayer-times', year, month, lang],
    queryFn: () => getMonthlyPrayerTimes(year, month),
    enabled: enabled && year > 0 && month >= 1 && month <= 12,
  });
}
