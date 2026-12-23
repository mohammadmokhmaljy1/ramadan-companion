export interface ReminderType {
  id: number;
  code: string;
  name: string;
  defaultMinutesBefore: number;
}

export interface NotificationReminder {
  reminderTypeId: number;
  enabled: boolean;
  minutesBefore: number;
  soundEnabled: boolean;
}

export interface NotificationSettings {
  reminders: NotificationReminder[];
}

export interface SaveNotificationSettingsPayload {
  reminders: NotificationReminder[];
}

export interface PushSubscriptionPayload {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPublicKeyResponse {
  publicKey: string;
}
