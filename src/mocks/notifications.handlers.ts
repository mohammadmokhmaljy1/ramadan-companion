import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { reminderTypes } from './db';
import { fail, ok } from './utils';

interface MockReminder {
  reminderTypeId: number;
  enabled: boolean;
  minutesBefore: number;
  soundEnabled: boolean;
}

interface MockNotificationSettings {
  reminders: MockReminder[];
}

const MOCK_NOTIFICATION_SETTINGS_KEY = 'mock-notification-settings';

const allowedMinutes = [0, 5, 10, 15, 30, 45, 60, 90, 120];

function createDefaultSettings(): MockNotificationSettings {
  return {
    reminders: reminderTypes.map((type) => ({
      reminderTypeId: type.id,
      enabled: false,
      minutesBefore: type.defaultMinutesBefore,
      soundEnabled: true,
    })),
  };
}

function isMockNotificationSettings(value: unknown): value is MockNotificationSettings {
  if (!value || typeof value !== 'object') return false;

  const settings = value as Record<string, unknown>;

  if (!Array.isArray(settings.reminders)) return false;

  return settings.reminders.every((reminder: unknown) => {
    if (!reminder || typeof reminder !== 'object') return false;

    const item = reminder as Record<string, unknown>;

    return (
      typeof item.reminderTypeId === 'number' &&
      typeof item.enabled === 'boolean' &&
      typeof item.minutesBefore === 'number' &&
      allowedMinutes.includes(item.minutesBefore) &&
      typeof item.soundEnabled === 'boolean'
    );
  });
}

function readPersistedSettings(): Map<number, MockNotificationSettings> {
  if (typeof window === 'undefined') return new Map();

  try {
    const stored = window.sessionStorage.getItem(MOCK_NOTIFICATION_SETTINGS_KEY);

    if (!stored) return new Map();

    const parsed = JSON.parse(stored) as Record<string, unknown>;

    return new Map(
      Object.entries(parsed)
        .filter(
          ([userId, value]) =>
            Number.isInteger(Number(userId)) && isMockNotificationSettings(value),
        )
        .map(([userId, value]) => [Number(userId), value as MockNotificationSettings]),
    );
  } catch {
    return new Map();
  }
}

const settingsByUserId = readPersistedSettings();

function persistSettings() {
  try {
    window.sessionStorage.setItem(
      MOCK_NOTIFICATION_SETTINGS_KEY,
      JSON.stringify(Object.fromEntries(settingsByUserId)),
    );
  } catch {
    // Keep settings in memory if session storage is unavailable.
  }
}

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

export const notificationsHandlers = [
  http.get('/me/notification-settings', async ({ request }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    let settings = settingsByUserId.get(user.id);

    if (!settings) {
      settings = createDefaultSettings();
      settingsByUserId.set(user.id, settings);
      persistSettings();
    }

    return HttpResponse.json(ok(settings));
  }),

  http.put('/me/notification-settings', async ({ request }) => {
    await delay(500);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const body = (await request.json()) as {
      reminders?: unknown;
    };

    if (!Array.isArray(body.reminders) || body.reminders.length !== reminderTypes.length) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid notification settings');
    }

    const reminders = body.reminders as MockReminder[];
    const submittedIds = reminders.map((reminder) => reminder.reminderTypeId);
    const expectedIds = reminderTypes.map((type) => type.id);

    const hasValidIds =
      new Set(submittedIds).size === expectedIds.length &&
      expectedIds.every((id) => submittedIds.includes(id));

    if (!hasValidIds || !isMockNotificationSettings({ reminders })) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid notification settings');
    }

    const settings: MockNotificationSettings = {
      reminders: reminders.map((reminder) => ({
        reminderTypeId: reminder.reminderTypeId,
        enabled: reminder.enabled,
        minutesBefore: reminder.minutesBefore,
        soundEnabled: reminder.soundEnabled,
      })),
    };

    settingsByUserId.set(user.id, settings);
    persistSettings();

    return HttpResponse.json(ok(settings));
  }),
];
