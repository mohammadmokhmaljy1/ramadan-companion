import { apiGet, apiPatch, apiPost } from '@/shared/api/api-helpers';

import type {
  AdminReminderType,
  CreateAdminReminderTypePayload,
  UpdateAdminReminderTypePayload,
} from './types';

export function getAdminReminderTypes(): Promise<AdminReminderType[]> {
  return apiGet<AdminReminderType[]>('/admin/reminder-types');
}

export function createAdminReminderType(
  payload: CreateAdminReminderTypePayload,
): Promise<AdminReminderType> {
  return apiPost<AdminReminderType, CreateAdminReminderTypePayload>(
    '/admin/reminder-types',
    payload,
  );
}

export function updateAdminReminderType(
  id: number,
  payload: UpdateAdminReminderTypePayload,
): Promise<AdminReminderType> {
  return apiPatch<AdminReminderType, UpdateAdminReminderTypePayload>(
    `/admin/reminder-types/${id}`,
    payload,
  );
}
