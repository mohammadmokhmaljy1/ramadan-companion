import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import type { SaveNotificationSettingsPayload } from '@/features/notifications/types';
import { useNotificationSettings } from './useNotificationSettings';

export function useNotificationSettingsForm() {
  const { data, isLoading, isError, refetch } = useNotificationSettings();

  const form = useForm<SaveNotificationSettingsPayload>({
    defaultValues: {
      reminders: [],
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (!data) return;

    reset({
      reminders: data.settings.reminders,
    });
  }, [data, reset]);

  return {
    form,
    reminderTypes: data?.reminderTypes ?? [],
    isLoading,
    isError,
    refetch,
  };
}
