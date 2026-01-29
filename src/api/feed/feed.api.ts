import { api } from '../client/api';

export const feedApi = {
  getFeed: async ({
    pageParam = 1,
    feedType = '',
  }: {
    pageParam?: number;
    feedType?: string;
  }): Promise<{ posts: any[]; nextPage: number | null; hasNextPage: boolean }> => {
    const response = await api.get<{
      data: { posts: any[]; pagination: { nextPage: number | null; hasNextPage: boolean } };
    }>('/post/', {
      params: { page: pageParam, feedType },
    });

    return {
      posts: response.data.data.posts,
      nextPage: response.data.data.pagination.nextPage,
      hasNextPage: response.data.data.pagination.hasNextPage,
    };
  },
  sharePost: async (reqBody: { postId: string; receiver: string }): Promise<any> => {
    const response = await api.post(`/post/share/${reqBody.postId}/${reqBody.receiver}`, reqBody);
    return response.data;
  },
  bookmark: async (reqBody: { entity: string; entityType: string }): Promise<any> => {
    const response = await api.post('/bookmark/', reqBody);
    return response.data;
  },
  unBookmark: async (reqBody: { entity: string; entityType: string }): Promise<any> => {
    const response = await api.delete('/bookmark', { data: reqBody });
    return response.data;
  },
};
