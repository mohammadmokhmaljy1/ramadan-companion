import { apiGet, apiPut } from '@/shared/api/api-helpers';

import type { Dua, DuaPayload } from './types';

export function getAdminDuas(search?: string): Promise<Dua[]> {
  return apiGet<Dua[]>('/admin/duas', {
    params: search ? { search } : undefined,
  });
}

export function updateAdminDua(ramadanDay: number, payload: DuaPayload): Promise<Dua> {
  return apiPut<Dua, DuaPayload>(`/admin/duas/${ramadanDay}`, payload);
}
