import { delay, http, HttpResponse } from 'msw';

import { todayData } from './db';
import { getAuthenticatedUser } from './auth.handlers';
import { fail, ok } from './utils';
import type { PrayerName } from '@/features/today/types';
const mockPrayerNames: PrayerName[] = ['dhuhr', 'asr', 'maghrib', 'isha', 'fajr', 'sunrise'];

let nextPrayerIndex = 0;
export const todayHandlers = [
  http.get('/me/today', async ({ request }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      const response = fail(401, 'UNAUTHORIZED', 'Authentication required');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      const response = fail(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');

      return HttpResponse.json(response.body, {
        status: response.status,
      });
    }
    const prayerName = mockPrayerNames[nextPrayerIndex];

    nextPrayerIndex = (nextPrayerIndex + 1) % mockPrayerNames.length;

    const prayerAt = new Date(Date.now() + 5 * 60 * 1000);

    const prayerTime = prayerAt.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    return HttpResponse.json(
      ok({
        ...todayData,
        daysUntilRamadan: null,
        isRamadan: true,
        ramadanDay: 12,
        nextPrayer: {
          name: prayerName,
          time: prayerTime,
          at: prayerAt.toISOString(),
        },
      }),
    );
  }),
];
