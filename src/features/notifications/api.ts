import { apiDelete, apiGet, apiPost, apiPut } from '@/shared/api/api-helpers';

import type {
  NotificationSettings,
  PushPublicKeyResponse,
  PushSubscriptionPayload,
  ReminderType,
  SaveNotificationSettingsPayload,
} from './types';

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

export function getPushPublicKey() {
  return apiGet<PushPublicKeyResponse>('/push/public-key');
}

export function createPushSubscription(payload: PushSubscriptionPayload) {
  return apiPost<void, PushSubscriptionPayload>('/me/push-subscriptions', payload);
}

export function deletePushSubscription(endpoint: string) {
  return apiDelete('/me/push-subscriptions', {
    data: { endpoint },
  });
}

export function sendTestNotification() {
  return apiPost<void>('/me/push-subscriptions/test');
}
