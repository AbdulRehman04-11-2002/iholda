import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '../auth/auth.keys';
import { momentsApi } from './moments.api';
import { momentsKeys } from './moments.keys';

export const useCreateMetMultipartMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: momentsApi.createMetMultipart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
      queryClient.invalidateQueries({ queryKey: momentsKeys.all() });
    },
  });
};

export const usePostMeetupFromQrMutation = () =>
  useMutation({
    mutationFn: momentsApi.postMeetupFromQr,
  });

export const useCreateMetMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: momentsApi.createMet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const useAttemptQuizMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: momentsApi.attemptQuiz,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};
