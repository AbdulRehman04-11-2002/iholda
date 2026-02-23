import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '../auth/auth.keys';
import { settingsApi } from './settings.api';

export const useDeactivateAccountMutation = () =>
  useMutation({
    mutationFn: settingsApi.deactivateAccount,
  });

export const useUpdateShopSettingsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: settingsApi.updateShopSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};
