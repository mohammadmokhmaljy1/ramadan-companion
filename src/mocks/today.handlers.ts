import { delay, http, HttpResponse } from 'msw';

import type { PrayerName } from '@/features/today/types';
import { todayData } from './db';
import { getAuthenticatedUser } from './auth.handlers';
import { mockTimings } from './prayer-times.handlers';
import { api, fail, ok } from './utils';
import { mockDuas } from './duas';

const prayerNames: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

function getNextPrayer() {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const nextPrayer = prayerNames.find((name) => {
    const [hour = 0, minute = 0] = mockTimings[name].split(':').map(Number);

    return hour * 60 + minute > currentMinutes;
  });

  const name = nextPrayer ?? 'fajr';
  const [hour = 0, minute = 0] = mockTimings[name].split(':').map(Number);

  const prayerAt = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + (nextPrayer ? 0 : 1),
    hour,
    minute,
  );

  return {
    name,
    time: mockTimings[name],
    at: prayerAt.toISOString(),
  };
}

export const todayHandlers = [
  http.get(api('/me/today'), async ({ request }) => {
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

    const ramadanDay = 12;
    const currentDua = mockDuas.find((dua) => dua.ramadanDay === ramadanDay);

    const language = request.headers.get('Accept-Language') ?? 'ar';
    const isEnglish = language.toLowerCase().startsWith('en');

    return HttpResponse.json(
      ok({
        ...todayData,
        daysUntilRamadan: null,
        isRamadan: true,
        ramadanDay,
        dua: currentDua?.textAr
          ? {
              ramadanDay,
              text: isEnglish ? currentDua.textEn : currentDua.textAr,
              source: currentDua.source || null,
            }
          : null,
        nextPrayer: getNextPrayer(),
      }),
    );
  }),
];
