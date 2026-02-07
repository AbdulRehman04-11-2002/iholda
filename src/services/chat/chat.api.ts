import { api } from '../client/api';
import type { ReelChatListResponse, ReelMessage, ReelMessagesResponse } from '../../types/ChatTypes';
import type { ApiEnvelope } from '../../types/ApiTypes';

export type SendVoiceNotePayload = {
  receiverId: string;
  audioUrl: string;
  duration: number;
  contentType: string;
  fileSize: number;
};

export const chatApi = {
  getReelChats: async (page: number): Promise<ReelChatListResponse> => {
    const response = await api.get<ReelChatListResponse>('/reel-chat', { params: { page } });
    return response.data;
  },

  getReelMessages: async ({
    userId,
    page = 1,
    limit = 25,
  }: {
    userId: string;
    page?: number;
    limit?: number;
  }): Promise<ReelMessagesResponse> => {
    const response = await api.get<ReelMessagesResponse>(`/reel-chat/messages/${userId}`, {
      params: { page, limit },
    });
    return response.data;
  },

  sendVoiceNote: async (payload: SendVoiceNotePayload): Promise<ApiEnvelope<ReelMessage>> => {
    const response = await api.post<ApiEnvelope<ReelMessage>>('/reel-chat/send-voice-note', payload);
    return response.data;
  },
};
