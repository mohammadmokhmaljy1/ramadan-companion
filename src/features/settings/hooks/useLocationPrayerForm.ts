import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import type { LocationPrayerSettingsPayload } from '@/shared/api/location-prayer';
import { locationPrayerSchema } from '@/features/settings/schemas/location-prayer-schema';
import { useLocationPrayerSettings } from './useLocationPrayerSettings';

export function useLocationPrayerForm() {
  const { data: settings, isLoading, isError, refetch } = useLocationPrayerSettings();

  const form = useForm<LocationPrayerSettingsPayload>({
    resolver: zodResolver(locationPrayerSchema),
    defaultValues: {
      country: '',
      city: '',
      calculationMethod: 1,
      hijriAdjustment: 0,
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (!settings) return;

    reset({
      country: settings.country,
      city: settings.city,
      calculationMethod: settings.calculationMethod,
      hijriAdjustment: settings.hijriAdjustment,
    });
  }, [settings, reset]);

  return { form, isLoading, isError, refetch };
}
