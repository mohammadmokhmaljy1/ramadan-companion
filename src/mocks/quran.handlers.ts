import { delay, http, HttpResponse } from 'msw';

import type { QuranPlan } from '@/features/quran/types';

import { getAuthenticatedUser } from './auth.handlers';
import { getMockQuranPlan, setMockQuranPlan, todayData } from './db';
import { fail, ok } from './utils';

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

export const quranHandlers = [
  http.get('/me/quran/plan', async ({ request }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const plan = getMockQuranPlan(user.id);

    if (!plan) {
      return errorResponse(404, 'NOT_FOUND', 'Quran plan not found');
    }

    return HttpResponse.json(ok(plan));
  }),

  http.post('/me/quran/plan', async ({ request }) => {
    await delay(500);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const existingPlan = getMockQuranPlan(user.id);

    if (existingPlan) {
      return errorResponse(409, 'PLAN_EXISTS', 'A Quran plan already exists');
    }

    const body = (await request.json()) as {
      khatmas?: unknown;
    };

    if (
      typeof body.khatmas !== 'number' ||
      !Number.isInteger(body.khatmas) ||
      body.khatmas < 1 ||
      body.khatmas > 10
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid khatmas count');
    }

    const season = todayData.season;

    if (!season) {
      return errorResponse(400, 'NO_ACTIVE_SEASON', 'There is no active Ramadan season');
    }

    const daysLeft = Math.max(0, season.daysCount - (todayData.ramadanDay ?? 0) + 1);

    if (daysLeft === 0) {
      return errorResponse(
        400,
        'NO_ACTIVE_SEASON',
        'There are no remaining days in the active season',
      );
    }

    const totalPages = 604 * body.khatmas;

    const plan: QuranPlan = {
      id: Date.now(),
      seasonId: season.id,
      khatmas: body.khatmas,
      totalPages,
      dailyWird: Math.ceil(totalPages / daysLeft),
      pagesRead: 0,
      remainingPages: totalPages,
      createdAt: new Date().toISOString(),
    };

    setMockQuranPlan(user.id, plan);

    return HttpResponse.json(ok(plan), {
      status: 201,
    });
  }),
];
