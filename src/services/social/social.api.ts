import { api } from '../client/api';
import type { FollowingListResponse } from '../../types/SocialTypes';

export const socialApi = {
  getUserFollowing: async (): Promise<FollowingListResponse> => {
    const response = await api.get<FollowingListResponse>('/social/following-list');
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
  }): Promise<FollowingListResponse> => {
    const response = await api.get<FollowingListResponse>('/social/following-list', {
      params: { page, limit, ...(search ? { search } : undefined) },
    });
    return response.data;
  },
};
