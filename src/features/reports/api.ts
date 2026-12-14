import { apiGet } from '@/shared/api/api-helpers';

import type { Report, ReportRange } from './types';

export function getReport(range: ReportRange, ramadanDay?: number): Promise<Report> {
  return apiGet<Report>('/me/reports', {
    params: {
      range,
      ...(ramadanDay !== undefined ? { ramadanDay } : {}),
    },
  });
}
