import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/features/auth/api';
import { useAuth } from '@/features/auth/context/useAuth';

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (user) => {
      updateUser(user);
      queryClient.invalidateQueries({ queryKey: ['today'] });
    },
  });
}
