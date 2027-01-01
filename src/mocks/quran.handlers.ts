import { delay, http, HttpResponse } from 'msw';

import type { QuranPlan, ReadingLogResponse } from '@/features/quran/types';

import { getAuthenticatedUser } from './auth.handlers';
import {
  addMockQuranReadingLog,
  deleteMockQuranReadingLog,
  getMockQuranPlan,
  getMockQuranReadingLogs,
  setMockQuranPlan,
  todayData,
} from './db';
import { fail, ok, api } from './utils';

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

export const quranHandlers = [
  http.get(api('/me/quran/plan'), async ({ request }) => {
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

  http.patch(api('/me/quran/plan'), async ({ request }) => {
    await delay(500);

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

    const body = (await request.json()) as {
      targetKhatmas?: unknown;
    };

    if (
      typeof body.targetKhatmas !== 'number' ||
      !Number.isInteger(body.targetKhatmas) ||
      body.targetKhatmas < 1 ||
      body.targetKhatmas > 10
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid target khatmas count');
    }

    const totalPagesTarget = 604 * body.targetKhatmas;
    const remainingPages = Math.max(totalPagesTarget - plan.totalPagesRead, 0);

    const season = todayData.season;
    const daysLeft = season ? Math.max(0, season.daysCount - (todayData.ramadanDay ?? 0) + 1) : 0;

    const updatedPlan: QuranPlan = {
      ...plan,
      targetKhatmas: body.targetKhatmas,
      totalPagesTarget,
      remainingPages,
      wirdToday: daysLeft > 0 ? Math.round(remainingPages / daysLeft) : plan.wirdToday,
      progressPercent:
        totalPagesTarget > 0 ? Math.min((plan.totalPagesRead / totalPagesTarget) * 100, 100) : 0,
    };

    setMockQuranPlan(user.id, updatedPlan);

    return HttpResponse.json(ok(updatedPlan));
  }),

  http.get(api('/me/quran/logs'), async ({ request }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    return HttpResponse.json(ok(getMockQuranReadingLogs(user.id)));
  }),

  http.delete(api('/me/quran/logs/:id'), async ({ request, params }) => {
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

    const logId = Number(params.id);

    if (!Number.isInteger(logId) || logId <= 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid reading log ID');
    }

    const deleted = deleteMockQuranReadingLog(user.id, logId);

    if (!deleted) {
      return errorResponse(404, 'NOT_FOUND', 'Reading log not found');
    }

    const remainingLogs = getMockQuranReadingLogs(user.id);
    const totalPagesRead = remainingLogs.reduce((total, log) => total + log.pagesCount, 0);

    const updatedPlan: QuranPlan = {
      ...plan,
      completedKhatmas: Math.floor(totalPagesRead / 604),
      lastPage: totalPagesRead % 604,
      totalPagesRead,
      remainingPages: Math.max(plan.totalPagesTarget - totalPagesRead, 0),
      progressPercent:
        plan.totalPagesTarget > 0
          ? Math.min((totalPagesRead / plan.totalPagesTarget) * 100, 100)
          : 0,
    };

    setMockQuranPlan(user.id, updatedPlan);

    return new HttpResponse(null, {
      status: 204,
    });
  }),

  http.post(api('/me/quran/plan'), async ({ request }) => {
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
      targetKhatmas?: unknown;
    };

    if (
      typeof body.targetKhatmas !== 'number' ||
      !Number.isInteger(body.targetKhatmas) ||
      body.targetKhatmas < 1 ||
      body.targetKhatmas > 10
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid target khatmas count');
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

    const totalPages = 604 * body.targetKhatmas;

    const plan: QuranPlan = {
      id: Date.now(),
      targetKhatmas: body.targetKhatmas,
      completedKhatmas: 0,
      lastPage: 0,
      totalPagesRead: 0,
      totalPagesTarget: totalPages,
      remainingPages: totalPages,
      wirdToday: Math.ceil(totalPages / daysLeft),
      progressPercent: 0,
    };

    setMockQuranPlan(user.id, plan);

    return HttpResponse.json(ok(plan), {
      status: 201,
    });
  }),
  http.post(api('/me/quran/logs'), async ({ request }) => {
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

    const body = (await request.json()) as {
      fromPage?: unknown;
      toPage?: unknown;
      ramadanDay?: unknown;
    };

    const fromPage = body.fromPage;
    const toPage = body.toPage;

    if (
      typeof fromPage !== 'number' ||
      !Number.isInteger(fromPage) ||
      fromPage < 1 ||
      fromPage > 604 ||
      typeof toPage !== 'number' ||
      !Number.isInteger(toPage) ||
      toPage < 1 ||
      toPage > 604 ||
      toPage < fromPage
    ) {
      return errorResponse(400, 'INVALID_PAGE_RANGE', 'Invalid page range');
    }

    const pagesCount = toPage - fromPage + 1;
    const completedPages = plan.lastPage + pagesCount;
    const completedKhatmas = Math.floor(completedPages / 604);
    const lastPage = completedPages % 604;

    const updatedPlan: QuranPlan = {
      ...plan,
      completedKhatmas: plan.completedKhatmas + completedKhatmas,
      lastPage,
      totalPagesRead: plan.totalPagesRead + pagesCount,
      remainingPages: Math.max(plan.totalPagesTarget - plan.totalPagesRead - pagesCount, 0),
      progressPercent: Math.min(
        ((plan.totalPagesRead + pagesCount) / plan.totalPagesTarget) * 100,
        100,
      ),
    };

    const log: ReadingLogResponse['log'] = {
      id: Date.now(),
      ramadanDay:
        typeof body.ramadanDay === 'number' ? body.ramadanDay : (todayData.ramadanDay ?? 1),
      fromPage,
      toPage,
      pagesCount,
      createdAt: new Date().toISOString(),
    };

    setMockQuranPlan(user.id, updatedPlan);
    addMockQuranReadingLog(user.id, log);

    const response: ReadingLogResponse = {
      log,
      plan: updatedPlan,
    };

    return HttpResponse.json(ok(response), {
      status: 201,
    });
  }),
];
