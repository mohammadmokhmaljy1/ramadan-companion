import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { calculationMethods, setMockOnboardingStatus } from './db';
import { fail, ok, api } from './utils';

interface MockSettings {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
  timezone: string;
  updatedAt: string;
}

const MOCK_SETTINGS_KEY = 'mock-user-settings';

function isMockSettings(value: unknown): value is MockSettings {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const settings = value as Record<string, unknown>;

  return (
    typeof settings.country === 'string' &&
    typeof settings.city === 'string' &&
    typeof settings.calculationMethod === 'number' &&
    (settings.hijriAdjustment === -1 ||
      settings.hijriAdjustment === 0 ||
      settings.hijriAdjustment === 1) &&
    typeof settings.timezone === 'string' &&
    typeof settings.updatedAt === 'string'
  );
}

function readPersistedSettings(): Map<number, MockSettings> {
  if (typeof window === 'undefined') {
    return new Map();
  }

  try {
    const storedSettings = window.sessionStorage.getItem(MOCK_SETTINGS_KEY);

    if (!storedSettings) {
      return new Map();
    }

    const parsed = JSON.parse(storedSettings) as Record<string, unknown>;

    return new Map(
      Object.entries(parsed)
        .filter(([userId, value]) => Number.isInteger(Number(userId)) && isMockSettings(value))
        .map(([userId, value]) => [Number(userId), value as MockSettings]),
    );
  } catch {
    return new Map();
  }
}

const settingsByUserId = readPersistedSettings();

export function getMockUserSettings(userId: number): MockSettings | null {
  return settingsByUserId.get(userId) ?? null;
}

function persistSettings() {
  try {
    window.sessionStorage.setItem(
      MOCK_SETTINGS_KEY,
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

export const settingsHandlers = [
  http.get(api('/me/settings'), async ({ request }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const settings = settingsByUserId.get(user.id);

    if (!settings) {
      return errorResponse(404, 'NOT_FOUND', 'User settings not found');
    }

    return HttpResponse.json(ok(settings));
  }),

  http.put(api('/me/settings'), async ({ request }) => {
    await delay(600);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    const body = (await request.json()) as {
      country?: unknown;
      city?: unknown;
      calculationMethod?: unknown;
      hijriAdjustment?: unknown;
    };

    if (
      typeof body.country !== 'string' ||
      !body.country.trim() ||
      typeof body.city !== 'string' ||
      !body.city.trim() ||
      body.city.trim().toLowerCase() === 'xyz' ||
      typeof body.calculationMethod !== 'number' ||
      !calculationMethods.some((method) => method.id === body.calculationMethod) ||
      (body.hijriAdjustment !== -1 && body.hijriAdjustment !== 0 && body.hijriAdjustment !== 1)
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid settings data');
    }

    const settings: MockSettings = {
      country: body.country.trim(),
      city: body.city.trim(),
      calculationMethod: body.calculationMethod,
      hijriAdjustment: body.hijriAdjustment,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      updatedAt: new Date().toISOString(),
    };

    settingsByUserId.set(user.id, settings);
    persistSettings();

    user.onboardingCompleted = true;
    setMockOnboardingStatus(user.id, true);

    return HttpResponse.json(ok(settings));
  }),
];
