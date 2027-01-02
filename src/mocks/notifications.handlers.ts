import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { reminderTypes } from './db';
import { api, fail, ok } from './utils';

interface MockNotificationSetting {
  reminderType: {
    id: number;
    code: string;
    name: string;
  };
  isEnabled: boolean;
  minutesBefore: number;
  playSound: boolean;
}

interface MockNotificationSettingsItem {
  reminderTypeId: number;
  isEnabled: boolean;
  minutesBefore: number;
  playSound: boolean;
}

type MockNotificationSettings = MockNotificationSetting[];

interface MockPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

const MOCK_NOTIFICATION_SETTINGS_KEY = 'mock-notification-settings';
const MOCK_PUSH_SUBSCRIPTIONS_KEY = 'mock-push-subscriptions';

function isValidMinutes(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 180;
}

function createDefaultSettings(): MockNotificationSettings {
  return reminderTypes.map((type) => ({
    reminderType: {
      id: type.id,
      code: type.code,
      name: type.name,
    },
    isEnabled: false,
    minutesBefore: type.defaultMinutesBefore,
    playSound: true,
  }));
}

function isMockNotificationSettings(value: unknown): value is MockNotificationSettings {
  if (!Array.isArray(value)) return false;

  return value.every((setting: unknown) => {
    if (!setting || typeof setting !== 'object') return false;

    const item = setting as Record<string, unknown>;
    const reminderType = item.reminderType;

    if (!reminderType || typeof reminderType !== 'object') return false;

    const type = reminderType as Record<string, unknown>;

    return (
      typeof type.id === 'number' &&
      typeof type.code === 'string' &&
      typeof type.name === 'string' &&
      typeof item.isEnabled === 'boolean' &&
      isValidMinutes(item.minutesBefore) &&
      typeof item.playSound === 'boolean'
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

function isMockPushSubscription(value: unknown): value is MockPushSubscription {
  if (!value || typeof value !== 'object') return false;

  const subscription = value as Record<string, unknown>;
  const keys = subscription.keys;

  if (!keys || typeof keys !== 'object') return false;

  const subscriptionKeys = keys as Record<string, unknown>;

  return (
    typeof subscription.endpoint === 'string' &&
    subscription.endpoint.trim().length > 0 &&
    typeof subscriptionKeys.p256dh === 'string' &&
    subscriptionKeys.p256dh.length > 0 &&
    typeof subscriptionKeys.auth === 'string' &&
    subscriptionKeys.auth.length > 0
  );
}

function readPersistedPushSubscriptions(): Map<number, MockPushSubscription[]> {
  if (typeof window === 'undefined') return new Map();

  try {
    const stored = window.sessionStorage.getItem(MOCK_PUSH_SUBSCRIPTIONS_KEY);

    if (!stored) return new Map();

    const parsed = JSON.parse(stored) as Record<string, unknown>;

    return new Map(
      Object.entries(parsed)
        .filter(([userId, value]) => {
          return (
            Number.isInteger(Number(userId)) &&
            Array.isArray(value) &&
            value.every(isMockPushSubscription)
          );
        })
        .map(([userId, value]) => [Number(userId), value as MockPushSubscription[]]),
    );
  } catch {
    return new Map();
  }
}

const pushSubscriptionsByUserId = readPersistedPushSubscriptions();

function persistPushSubscriptions() {
  try {
    window.sessionStorage.setItem(
      MOCK_PUSH_SUBSCRIPTIONS_KEY,
      JSON.stringify(Object.fromEntries(pushSubscriptionsByUserId)),
    );
  } catch {
    // Keep subscriptions in memory if session storage is unavailable.
  }
}

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

function getEligibleUser(request: Request) {
  const user = getAuthenticatedUser(request);

  if (!user) {
    return {
      user: null,
      error: errorResponse(401, 'UNAUTHORIZED', 'Authentication required'),
    };
  }

  if (!user.onboardingCompleted && user.role === 'USER') {
    return {
      user: null,
      error: errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first'),
    };
  }

  return { user, error: null };
}

export const notificationsHandlers = [
  http.get(api('/me/notification-settings'), async ({ request }) => {
    await delay(300);

    const { user, error } = getEligibleUser(request);

    if (error || !user) return error;

    let settings = settingsByUserId.get(user.id);

    if (!settings) {
      settings = createDefaultSettings();
      settingsByUserId.set(user.id, settings);
      persistSettings();
    }

    return HttpResponse.json(ok(settings));
  }),

  http.put(api('/me/notification-settings'), async ({ request }) => {
    await delay(500);

    const { user, error } = getEligibleUser(request);

    if (error || !user) return error;

    const body = (await request.json()) as {
      items?: unknown;
    };

    if (!Array.isArray(body.items) || body.items.length !== reminderTypes.length) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid notification settings');
    }

    const items = body.items as MockNotificationSettingsItem[];
    const expectedIds = reminderTypes.map((type) => type.id);
    const submittedIds = items.map((item) => item?.reminderTypeId);

    const hasValidIds =
      submittedIds.every((id) => typeof id === 'number') &&
      new Set(submittedIds).size === expectedIds.length &&
      expectedIds.every((id) => submittedIds.includes(id));

    if (!hasValidIds) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid notification settings');
    }

    const invalidMinutesIndex = items.findIndex((item) => !isValidMinutes(item.minutesBefore));

    if (invalidMinutesIndex !== -1) {
      const response = fail(400, 'VALIDATION_ERROR', 'Validation failed', [
        {
          field: `items.${invalidMinutesIndex}.minutesBefore`,
          errors: ['minutesBefore must be an integer between 0 and 180'],
        },
      ]);

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    const hasInvalidFields = items.some(
      (item) => typeof item.isEnabled !== 'boolean' || typeof item.playSound !== 'boolean',
    );

    if (hasInvalidFields) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid notification settings');
    }

    const settings: MockNotificationSettings = reminderTypes.map((type) => {
      const item = items.find((entry) => entry.reminderTypeId === type.id)!;

      return {
        reminderType: {
          id: type.id,
          code: type.code,
          name: type.name,
        },
        isEnabled: item.isEnabled,
        minutesBefore: item.minutesBefore,
        playSound: item.playSound,
      };
    });

    settingsByUserId.set(user.id, settings);
    persistSettings();

    return HttpResponse.json(ok(settings));
  }),

  http.get(api('/push/public-key'), async () => {
    await delay(200);

    const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

    return HttpResponse.json(ok({ publicKey: publicKey || null }));
  }),

  http.post(api('/me/push-subscriptions'), async ({ request }) => {
    await delay(300);

    const { user, error } = getEligibleUser(request);

    if (error || !user) return error;

    const body: unknown = await request.json();

    if (!isMockPushSubscription(body)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid push subscription');
    }

    const subscriptions = pushSubscriptionsByUserId.get(user.id) ?? [];

    const existingIndex = subscriptions.findIndex(
      (subscription) => subscription.endpoint === body.endpoint,
    );

    if (existingIndex >= 0) {
      subscriptions[existingIndex] = body;
    } else {
      subscriptions.push(body);
    }

    pushSubscriptionsByUserId.set(user.id, subscriptions);
    persistPushSubscriptions();

    return HttpResponse.json(ok({}), { status: 201 });
  }),

  http.delete(api('/me/push-subscriptions'), async ({ request }) => {
    await delay(300);

    const { user, error } = getEligibleUser(request);

    if (error || !user) return error;

    const body = (await request.json()) as {
      endpoint?: unknown;
    };

    if (typeof body.endpoint !== 'string' || !body.endpoint.trim()) {
      return errorResponse(400, 'VALIDATION_ERROR', 'A valid endpoint is required');
    }

    const subscriptions = pushSubscriptionsByUserId.get(user.id) ?? [];

    pushSubscriptionsByUserId.set(
      user.id,
      subscriptions.filter((subscription) => subscription.endpoint !== body.endpoint),
    );

    persistPushSubscriptions();

    return new HttpResponse(null, { status: 204 });
  }),

  http.post(api('/me/push-subscriptions/test'), async ({ request }) => {
    await delay(300);

    const { user, error } = getEligibleUser(request);

    if (error || !user) return error;

    const subscriptions = pushSubscriptionsByUserId.get(user.id) ?? [];

    if (subscriptions.length === 0) {
      return errorResponse(404, 'PUSH_SUBSCRIPTION_NOT_FOUND', 'No push subscription found');
    }

    return HttpResponse.json(ok({ accepted: true }), { status: 202 });
  }),
];
