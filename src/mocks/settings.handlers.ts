import { delay, http, HttpResponse } from 'msw';

import { getAuthenticatedUser } from './auth.handlers';
import { calculationMethods, setMockOnboardingStatus } from './db';
import { fail, ok } from './utils';

interface MockSettings {
  country: string;
  city: string;
  calculationMethod: number;
  hijriAdjustment: -1 | 0 | 1;
  timezone: string;
  updatedAt: string;
}

const settingsByUserId = new Map<number, MockSettings>();

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

export const settingsHandlers = [
  http.put('/me/settings', async ({ request }) => {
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
    user.onboardingCompleted = true;
    setMockOnboardingStatus(user.id, true);

    return HttpResponse.json(ok(settings));
  }),
];
