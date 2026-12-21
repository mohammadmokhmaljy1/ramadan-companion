import { apiGet } from '@/shared/api/api-helpers';

import type { AdminDashboard } from './types';

export function getAdminDashboard(): Promise<AdminDashboard> {
  return apiGet<AdminDashboard>('/admin/dashboard');
}
