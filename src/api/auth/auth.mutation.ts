import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { authKeys } from './auth.keys';

export const useUpdateCurrentUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.updateCurrentUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

