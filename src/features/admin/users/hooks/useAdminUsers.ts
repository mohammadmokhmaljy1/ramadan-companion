import { useQuery } from '@tanstack/react-query';
import { getAdminUserDetails, getAdminUsers } from '../api';
import type { AdminUsersParams } from '../types';

export const adminUsersQueryKey = (params: AdminUsersParams) => ['admin', 'users', params] as const;

export const adminUserDetailsQueryKey = (userId: number) => ['admin', 'users', userId] as const;

export function useAdminUsers(params: AdminUsersParams) {
  return useQuery({
    queryKey: adminUsersQueryKey(params),
    queryFn: () => getAdminUsers(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useAdminUserDetails(userId: number) {
  return useQuery({
    queryKey: adminUserDetailsQueryKey(userId),
    queryFn: () => getAdminUserDetails(userId),
    enabled: Number.isInteger(userId) && userId > 0,
  });
}
