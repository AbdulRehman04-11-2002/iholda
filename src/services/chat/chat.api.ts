import { api } from '../client/api';
import type { ReelChatListResponse, ReelMessagesResponse } from '../../types/ChatTypes';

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
};
