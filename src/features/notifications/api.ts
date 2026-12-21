import { apiGet, apiPut } from '@/shared/api/api-helpers';

import type { NotificationSettings, ReminderType, SaveNotificationSettingsPayload } from './types';

export function getReminderTypes() {
  return apiGet<ReminderType[]>('/lookups/reminder-types');
}

export function getNotificationSettings() {
  return apiGet<NotificationSettings>('/me/notification-settings');
}

export function saveNotificationSettings(payload: SaveNotificationSettingsPayload) {
  return apiPut<NotificationSettings, SaveNotificationSettingsPayload>(
    '/me/notification-settings',
    payload,
  );
}
