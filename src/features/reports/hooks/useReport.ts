import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { getReport } from '@/features/reports/api';

import type { ReportRange } from '../types';

export function useReport(range: ReportRange, ramadanDay?: number) {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage ?? i18n.language ?? 'ar';
  const lang = currentLanguage.startsWith('en') ? 'en' : 'ar';

  return useQuery({
    queryKey: ['report', range, ramadanDay, lang],
    queryFn: () => getReport(range, ramadanDay),
  });
}
