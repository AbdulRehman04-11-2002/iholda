import { useMutation } from '@tanstack/react-query';
import { mediaApi } from './media.api';

export const useUploadImageMutation = () =>
  useMutation({
    mutationFn: mediaApi.uploadImage,
  });

export const useUploadAudioMutation = () =>
  useMutation({
    mutationFn: mediaApi.uploadAudio,
  });
