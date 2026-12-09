import { apiGet, apiPost } from '@/shared/api/api-helpers';

import type { CreateQuranPlanPayload, QuranPlan } from './types';

export function getQuranPlan() {
  return apiGet<QuranPlan>('/me/quran/plan');
}

export function createQuranPlan(payload: CreateQuranPlanPayload) {
  return apiPost<QuranPlan, CreateQuranPlanPayload>('/me/quran/plan', payload);
}
