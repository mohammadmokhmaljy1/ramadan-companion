import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/features/auth/api';
import type { LoginPayload } from '@/features/auth/types';

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginPayload) => authApi.login(data),
  });
}
