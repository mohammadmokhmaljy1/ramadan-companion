import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import type { NotificationSettingsFormValues } from '@/features/notifications/types';

import { useNotificationSettings } from './useNotificationSettings';

export function useNotificationSettingsForm() {
  const { data, isLoading, isError, refetch } = useNotificationSettings();

  const form = useForm<NotificationSettingsFormValues>({
    defaultValues: {
      items: [],
    },
  });

  const { reset } = form;

  useEffect(() => {
    if (!data) return;

    reset({
      items: data.settings,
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
