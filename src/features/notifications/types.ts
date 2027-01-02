export interface ReminderType {
  id: number;
  code: string;
  name: string;
  defaultMinutesBefore: number;
}

export interface NotificationSetting {
  reminderType: {
    id: number;
    code: string;
    name: string;
  };
  isEnabled: boolean;
  minutesBefore: number;
  playSound: boolean;
}

export interface NotificationSettingsFormValues {
  items: NotificationSetting[];
}

export interface SaveNotificationSettingsItem {
  reminderTypeId: number;
  isEnabled: boolean;
  minutesBefore: number;
  playSound: boolean;
}

export interface SaveNotificationSettingsPayload {
  items: SaveNotificationSettingsItem[];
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
