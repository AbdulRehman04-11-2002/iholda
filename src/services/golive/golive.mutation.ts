import { useMutation } from '@tanstack/react-query';
import { goLiveApi } from './golive.api';

export const useAgoraTokenMutation = () =>
  useMutation({
    mutationFn: goLiveApi.agoraToken,
  });

export const useRejectLiveRequestMutation = () =>
  useMutation({
    mutationFn: goLiveApi.rejectRequest,
  });

export const useShareLiveMutation = () =>
  useMutation({
    mutationFn: goLiveApi.shareLive,
  });

export const useRemoveCoHostMutation = () =>
  useMutation({
    mutationFn: goLiveApi.removeCoHost,
  });
