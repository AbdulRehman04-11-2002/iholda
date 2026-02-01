import { api } from '../client/api';

export const chatApi = {
  getReelChats: async (page: number) => {
    const response = await api.get('/reel-chat', { params: { page } });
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
  }) => {
    const response = await api.get(`/reel-chat/messages/${userId}`, { params: { page, limit } });
    return response.data;
  },
};

