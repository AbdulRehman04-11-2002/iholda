import { api } from '../client/api';

export const socialApi = {
  getUserFollowing: async () => {
    const response = await api.get('/social/following-list');
    return response.data;
  },

  getFollowingList: async ({
    page = 1,
    limit = 20,
    search,
  }: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const response = await api.get('/social/following-list', {
      params: { page, limit, ...(search ? { search } : undefined) },
    });
    return response.data;
  },
};

