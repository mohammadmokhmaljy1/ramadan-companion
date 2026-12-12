import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/shared/api/api-helpers';

import type { CreateGoalPayload, Goal, GoalDetails, UpdateGoalPayload } from './types';

export function getGoals(archived = false) {
  return apiGet<Goal[]>(`/me/goals?archived=${archived}`);
}

export function getGoalDetails(id: number) {
  return apiGet<GoalDetails>(`/me/goals/${id}`);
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

export function updateGoalProgress(id: number, ramadanDay: number, value: number) {
  return apiPut<Goal, { value: number }>(`/me/goals/${id}/progress/${ramadanDay}`, { value });
}
