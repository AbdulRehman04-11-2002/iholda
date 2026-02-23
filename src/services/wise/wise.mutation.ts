import { useMutation, useQueryClient } from '@tanstack/react-query';
import { wiseApi } from './wise.api';
import { wiseKeys } from './wise.keys';
import { walletKeys } from '../wallet/wallet.keys';
import type { WiseWithdrawRequest } from '../../types/WiseTypes';

export const useCreateWiseRecipientMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: wiseApi.createRecipient,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: wiseKeys.recipientStatus() });
    },
  });
};

export const useResendWiseRecipientMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: wiseApi.resendRecipientSetupEmail,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: wiseKeys.recipientStatus() });
    },
  });
};

export const useWiseWithdrawMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: WiseWithdrawRequest) => wiseApi.withdraw(variables),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: wiseKeys.recipientStatus() });
      queryClient.invalidateQueries({ queryKey: wiseKeys.withdrawals() });
      queryClient.invalidateQueries({ queryKey: walletKeys.all() });
    },
  });
};
