import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/api/api-helpers';

import type { Season, SeasonPayload } from './types';

export function getAdminSeasons(): Promise<Season[]> {
  return apiGet<Season[]>('/admin/seasons');
}

export function createAdminSeason(payload: SeasonPayload): Promise<Season> {
  return apiPost<Season, SeasonPayload>('/admin/seasons', payload);
}

export function updateAdminSeason(id: number, payload: SeasonPayload): Promise<Season> {
  return apiPatch<Season, SeasonPayload>(`/admin/seasons/${id}`, payload);
}

export function deleteAdminSeason(id: number): Promise<void> {
  return apiDelete(`/admin/seasons/${id}`);
}
