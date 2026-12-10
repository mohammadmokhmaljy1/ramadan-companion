import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/api/api-helpers';

import type { CreateGoalPayload, Goal, UpdateGoalPayload } from './types';

export function getGoals() {
  return apiGet<Goal[]>('/me/goals?archived=false');
}

export function createGoal(payload: CreateGoalPayload) {
  return apiPost<Goal, CreateGoalPayload>('/me/goals', payload);
}

export function updateGoal(id: number, payload: UpdateGoalPayload) {
  return apiPatch<Goal, UpdateGoalPayload>(`/me/goals/${id}`, payload);
}

export function deleteGoal(id: number) {
  return apiDelete(`/me/goals/${id}`);
}
