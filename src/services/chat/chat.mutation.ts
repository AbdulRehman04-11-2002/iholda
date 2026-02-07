import { useMutation } from '@tanstack/react-query';
import { chatApi } from './chat.api';

export const useSendVoiceNoteMutation = () =>
  useMutation({
    mutationFn: chatApi.sendVoiceNote,
  });
