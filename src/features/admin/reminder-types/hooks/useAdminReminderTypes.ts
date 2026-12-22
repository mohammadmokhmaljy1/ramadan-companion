import { useQuery } from '@tanstack/react-query';

import { getAdminReminderTypes } from '../api';

export const adminReminderTypesQueryKey = ['admin', 'reminder-types'] as const;

export function useAdminReminderTypes() {
  return useQuery({
    queryKey: adminReminderTypesQueryKey,
    queryFn: getAdminReminderTypes,
  });
}
