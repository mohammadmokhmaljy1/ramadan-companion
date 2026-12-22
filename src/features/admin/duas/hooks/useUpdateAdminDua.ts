import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAdminDua } from '../api';
import type { Dua, DuaPayload } from '../types';
import { adminDuasQueryKey } from './useAdminDuas';

interface UpdateAdminDuaVariables {
  ramadanDay: number;
  payload: DuaPayload;
}

export function useUpdateAdminDua() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ramadanDay, payload }: UpdateAdminDuaVariables) =>
      updateAdminDua(ramadanDay, payload),

    onSuccess: (updatedDua) => {
      queryClient.setQueriesData<Dua[]>(
        { queryKey: adminDuasQueryKey('').slice(0, 2) },
        (oldData) =>
          oldData?.map((dua) => (dua.ramadanDay === updatedDua.ramadanDay ? updatedDua : dua)),
      );
    },
  });
}
