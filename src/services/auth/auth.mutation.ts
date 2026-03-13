import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { authKeys } from './auth.keys';
import type { UsernameAvailabilityResponseType } from '../../types/AuthTypes';

export const useUpdateCurrentUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.updateCurrentUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const useVerifyEmailBeforeRegisterMutation = () =>
  useMutation({
    mutationFn: authApi.verifyEmailBeforeRegister,
  });

export const useVerifyOtpMutation = () =>
  useMutation({
    mutationFn: authApi.verifyOtp,
  });

export const useResetPinCodeConfirmMutation = () =>
  useMutation({
    mutationFn: authApi.resetPinCodeConfirm,
  });

export const useResetPinCodeFromCodeMutation = () =>
  useMutation({
    mutationFn: authApi.resetPinCodeFromCode,
  });

export const useAuthRegisterMutation = () =>
  useMutation({
    mutationFn: authApi.authRegister,
  });

export const useSetReferralCodeMutation = () =>
  useMutation({
    mutationFn: authApi.setReferralCode,
  });

export const useCheckUsernameMutation = () =>
  useMutation<UsernameAvailabilityResponseType, Error, { username: string }>({
    mutationFn: authApi.checkUsername,
  });
