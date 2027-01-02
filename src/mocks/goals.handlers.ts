import { delay, http, HttpResponse } from 'msw';

import type { CreateGoalPayload, UpdateGoalPayload } from '@/features/goals/types';

import { getAuthenticatedUser } from './auth.handlers';
import {
  createMockGoal,
  deleteMockGoal,
  getMockGoalProgress,
  getMockGoals,
  updateMockGoal,
  updateMockGoalProgress,
} from './db';
import { api, fail, ok } from './utils';

function errorResponse(status: number, code: string, message: string) {
  const response = fail(status, code, message);

  return HttpResponse.json(response.body, {
    status: response.status,
  });
}

export const goalsHandlers = [
  http.get(api('/me/goals'), async ({ request }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const url = new URL(request.url);
    const archived = url.searchParams.get('archived') === 'true';

    const userGoals = getMockGoals(user.id).filter((goal) => goal.isArchived === archived);

    return HttpResponse.json(ok(userGoals));
  }),

  http.get(api('/me/goals/:id'), async ({ request, params }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const goalId = Number(params.id);

    if (!Number.isInteger(goalId) || goalId <= 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal ID');
    }

    const goal = getMockGoals(user.id).find((item) => item.id === goalId);

    if (!goal) {
      return errorResponse(404, 'NOT_FOUND', 'Goal not found');
    }

    return HttpResponse.json(
      ok({
        ...goal,
        progress: getMockGoalProgress(user.id, goalId),
      }),
    );
  }),

  http.post(api('/me/goals'), async ({ request }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const body = (await request.json()) as CreateGoalPayload;

    if (
      typeof body.title !== 'string' ||
      !body.title.trim() ||
      (body.type !== 'DAILY' && body.type !== 'CUMULATIVE') ||
      typeof body.unit !== 'string' ||
      !body.unit.trim() ||
      typeof body.targetValue !== 'number' ||
      !Number.isFinite(body.targetValue) ||
      body.targetValue <= 0
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal data');
    }

    const goal = createMockGoal(user.id, {
      ...body,
      title: body.title.trim(),
      unit: body.unit.trim(),
    });

    return HttpResponse.json(ok(goal), {
      status: 201,
    });
  }),

  http.patch(api('/me/goals/:id'), async ({ request, params }) => {
    await delay(400);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const goalId = Number(params.id);

    if (!Number.isInteger(goalId) || goalId <= 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal ID');
    }

    const body = (await request.json()) as UpdateGoalPayload;

    if (
      (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim())) ||
      (body.type !== undefined && body.type !== 'DAILY' && body.type !== 'CUMULATIVE') ||
      (body.isArchived !== undefined && typeof body.isArchived !== 'boolean') ||
      (body.unit !== undefined && (typeof body.unit !== 'string' || !body.unit.trim())) ||
      (body.targetValue !== undefined &&
        (typeof body.targetValue !== 'number' ||
          !Number.isFinite(body.targetValue) ||
          body.targetValue <= 0)) ||
      (body.description !== undefined &&
        body.description !== null &&
        typeof body.description !== 'string') ||
      (body.reminderTime !== undefined &&
        body.reminderTime !== null &&
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.reminderTime))
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal data');
    }

    const updatedGoal = updateMockGoal(user.id, goalId, body);

    if (!updatedGoal) {
      return errorResponse(404, 'NOT_FOUND', 'Goal not found');
    }

    return HttpResponse.json(ok(updatedGoal));
  }),

  http.put(api('/me/goals/:id/progress/:ramadanDay'), async ({ request, params }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const goalId = Number(params.id);
    const ramadanDay = Number(params.ramadanDay);

    if (
      !Number.isInteger(goalId) ||
      goalId <= 0 ||
      !Number.isInteger(ramadanDay) ||
      ramadanDay < 1 ||
      ramadanDay > 30
    ) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal ID or Ramadan day');
    }

    const body = (await request.json()) as { value?: number };

    if (typeof body.value !== 'number' || !Number.isFinite(body.value) || body.value < 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid progress value');
    }

    const updatedGoal = updateMockGoalProgress(user.id, goalId, ramadanDay, body.value);

    if (!updatedGoal) {
      return errorResponse(404, 'NOT_FOUND', 'Goal not found');
    }

    return HttpResponse.json(ok(updatedGoal));
  }),

  http.delete(api('/me/goals/:id'), async ({ request, params }) => {
    await delay(300);

    const user = getAuthenticatedUser(request);

    if (!user) {
      return errorResponse(401, 'UNAUTHORIZED', 'Authentication required');
    }

    if (!user.onboardingCompleted && user.role === 'USER') {
      return errorResponse(403, 'ONBOARDING_REQUIRED', 'Complete onboarding first');
    }

    const goalId = Number(params.id);

    if (!Number.isInteger(goalId) || goalId <= 0) {
      return errorResponse(400, 'VALIDATION_ERROR', 'Invalid goal ID');
    }

    const deleted = deleteMockGoal(user.id, goalId);

    if (!deleted) {
      return errorResponse(404, 'NOT_FOUND', 'Goal not found');
    }

    return new HttpResponse(null, {
      status: 204,
    });
  }),
];
