import { apiGet } from '@/shared/api/api-helpers';
import type { AdminUserDetails, AdminUsersParams, AdminUsersResponse } from './types';

export function getAdminUsers(params: AdminUsersParams): Promise<AdminUsersResponse> {
  const searchParams = new URLSearchParams();

  if (params.search) {
    searchParams.set('search', params.search);
  }

  if (params.sort) {
    searchParams.set('sort', params.sort);
  }

  searchParams.set('page', String(params.page));
  searchParams.set('limit', String(params.limit));

  return apiGet<AdminUsersResponse>(`/admin/users?${searchParams.toString()}`);
}

export function getAdminUserDetails(userId: number): Promise<AdminUserDetails> {
  return apiGet<AdminUserDetails>(`/admin/users/${userId}`);
}
