import { delay, http, HttpResponse } from 'msw';

import { fastMissReasons, getMockWorshipLog, setMockWorshipLog } from './db';
import { getAuthenticatedUser } from './auth.handlers';
import { api, fail, ok } from './utils';
import type { WorshipDaySummary, WorshipLog } from '@/features/worship/types';

const MOCK_CURRENT_RAMADAN_DAY = 12;

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, { status });
}

function isValidDay(day: number) {
  return Number.isInteger(day) && day >= 1 && day <= 30;
}

function isIntegerInRange(value: unknown, min: number, max: number) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export const worshipHandlers = [
  http.get(api('/me/worship'), async ({ request }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Please complete onboarding.');
    }

    const currentRamadanDay = MOCK_CURRENT_RAMADAN_DAY;

    const days: WorshipDaySummary[] = Array.from({ length: currentRamadanDay }, (_, index) => {
      const ramadanDay = index + 1;
      const log = getMockWorshipLog(user.id, ramadanDay);

      const completedItems = [
        log.fasted || log.fastMissReasonId !== null,
        log.congregationCount > 0,
        log.tarawihRakats > 0,
        log.qiyamRakats > 0,
        log.nawafilRakats > 0,
        log.morningAdhkar && log.eveningAdhkar,
        log.sadaqah,
      ];

      const completion = (completedItems.filter(Boolean).length / completedItems.length) * 100;

      return {
        ramadanDay,
        fasted: log.fasted,
        completion: Math.round(completion),
      };
    });

    return HttpResponse.json(ok(days));
  }),

  http.get(api('/me/worship/:ramadanDay'), async ({ request, params }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Please complete onboarding.');
    }

    const ramadanDay = Number(params.ramadanDay);

    if (!isValidDay(ramadanDay)) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid Ramadan day.');
    }

    return HttpResponse.json(ok(getMockWorshipLog(user.id, ramadanDay)));
  }),

  http.put(api('/me/worship/:ramadanDay'), async ({ request, params }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required.');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Please complete onboarding.');
    }

    const ramadanDay = Number(params.ramadanDay);

    if (!isValidDay(ramadanDay) || ramadanDay > MOCK_CURRENT_RAMADAN_DAY) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid Ramadan day.');
    }

    const body = (await request.json()) as Record<string, unknown>;

    const validFastMissReason =
      body.fasted === true
        ? body.fastMissReasonId === null
        : typeof body.fastMissReasonId === 'number' &&
          fastMissReasons.some((reason) => reason.id === body.fastMissReasonId);

    const isValidPayload =
      body.ramadanDay === ramadanDay &&
      typeof body.fasted === 'boolean' &&
      validFastMissReason &&
      isIntegerInRange(body.congregationCount, 0, 5) &&
      isIntegerInRange(body.tarawihRakats, 0, 20) &&
      isIntegerInRange(body.qiyamRakats, 0, 20) &&
      isIntegerInRange(body.nawafilRakats, 0, 20) &&
      typeof body.morningAdhkar === 'boolean' &&
      typeof body.eveningAdhkar === 'boolean' &&
      typeof body.sadaqah === 'boolean';

    if (!isValidPayload) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid worship log data.');
    }

    const worshipLog: WorshipLog = {
      ramadanDay,
      fasted: body.fasted as boolean,
      fastMissReasonId: body.fastMissReasonId as number | null,
      congregationCount: body.congregationCount as number,
      tarawihRakats: body.tarawihRakats as number,
      qiyamRakats: body.qiyamRakats as number,
      nawafilRakats: body.nawafilRakats as number,
      morningAdhkar: body.morningAdhkar as boolean,
      eveningAdhkar: body.eveningAdhkar as boolean,
      sadaqah: body.sadaqah as boolean,
      updatedAt: new Date().toISOString(),
    };

    setMockWorshipLog(user.id, worshipLog);

    return HttpResponse.json(ok(worshipLog));
  }),
];
