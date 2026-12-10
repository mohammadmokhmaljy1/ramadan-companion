import { apiGet, apiPut } from '@/shared/api/api-helpers';

import type { SaveWorshipDayPayload, WorshipDaySummary, WorshipLog } from './types';

export interface FastMissReason {
  id: number;
  name: string;
}

export function getFastMissReasons() {
  return apiGet<FastMissReason[]>('/lookups/fast-miss-reasons');
}

export function getWorshipDay(day: number) {
  return apiGet<WorshipLog>(`/me/worship/${day}`);
}

export function getWorshipDays() {
  return apiGet<WorshipDaySummary[]>('/me/worship');
}

export function saveWorshipDay(payload: SaveWorshipDayPayload) {
  return apiPut<WorshipLog, SaveWorshipDayPayload>(`/me/worship/${payload.ramadanDay}`, payload);
}
