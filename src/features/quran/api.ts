import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/api/api-helpers';
import type {
  CreateQuranPlanPayload,
  CreateReadingLogPayload,
  QuranPlan,
  QuranReadingLog,
  ReadingLogResponse,
  UpdateQuranPlanPayload,
} from './types';

export function getQuranPlan() {
  return apiGet<QuranPlan>('/me/quran/plan');
}

export function updateQuranPlan(payload: UpdateQuranPlanPayload) {
  return apiPatch<QuranPlan, UpdateQuranPlanPayload>('/me/quran/plan', payload);
}

export function createQuranPlan(payload: CreateQuranPlanPayload) {
  return apiPost<QuranPlan, CreateQuranPlanPayload>('/me/quran/plan', payload);
}

export function createReadingLog(payload: CreateReadingLogPayload) {
  return apiPost<ReadingLogResponse, CreateReadingLogPayload>('/me/quran/logs', payload);
}

export function getQuranReadingLogs() {
  return apiGet<QuranReadingLog[]>('/me/quran/logs');
}
export function deleteQuranReadingLog(id: number) {
  return apiDelete(`/me/quran/logs/${id}`);
}
