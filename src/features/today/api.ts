import { apiGet } from '@/shared/api/api-helpers';

import type { Today } from './types';

export function getToday() {
  return apiGet<Today>('/me/today');
}
