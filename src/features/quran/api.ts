import { apiGet, apiPost } from '@/shared/api/api-helpers';

import type {
  CreateQuranPlanPayload,
  CreateReadingLogPayload,
  QuranPlan,
  ReadingLogResponse,
} from './types';

export function getQuranPlan() {
  return apiGet<QuranPlan>('/me/quran/plan');
}

export function createQuranPlan(payload: CreateQuranPlanPayload) {
  return apiPost<QuranPlan, CreateQuranPlanPayload>('/me/quran/plan', payload);
}

export function createReadingLog(payload: CreateReadingLogPayload) {
  return apiPost<ReadingLogResponse, CreateReadingLogPayload>('/me/quran/logs', payload);
}
