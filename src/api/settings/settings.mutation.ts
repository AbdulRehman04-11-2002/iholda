import { useMutation } from '@tanstack/react-query';
import { settingsApi } from './settings.api';

export const useDeactivateAccountMutation = () =>
  useMutation({
    mutationFn: settingsApi.deactivateAccount,
  });

