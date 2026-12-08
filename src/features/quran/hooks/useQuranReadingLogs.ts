import { useQuery } from '@tanstack/react-query';

import { getQuranReadingLogs } from '../api';

export const quranReadingLogsQueryKey = ['quran-reading-logs'];

export function useQuranReadingLogs() {
  return useQuery({
    queryKey: quranReadingLogsQueryKey,
    queryFn: getQuranReadingLogs,
  });
}
