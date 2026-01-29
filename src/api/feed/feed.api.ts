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
  editPostCaption: async ({ text, postId }: { text: string; postId: string }) => {
    const response = await api.put(`/post/edit-post/${postId}`, { text });
    return response.data;
  },
  deleteUserPost: async (postId: string) => {
    const response = await api.delete(`/post/${postId}`);
    return response.data;
  },
  downloadPost: async ({ postId }: { postId: string }) => {
    const response = await api.post('/post/download', { postId });
    return response.data;
  },
  reportPost: async (reqBody: { post?: string; reason: string; reportedUser?: string }) => {
    const response = await api.post('/report', reqBody);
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
  getPostComments: async ({ postId, parentId }: { postId: string; parentId?: string }) => {
    const response = await api.get(`/comments/${postId}`, {
      params: parentId ? { parent: parentId } : undefined,
    });
    return response.data;
  },
  addComment: async (reqBody: { post: string; parent?: string; text: string }) => {
    const response = await api.post('/comments', reqBody);
    return response.data;
  },
  likeUnlikePost: async (req: { postId?: string; entity?: string } | string) => {
    const id = typeof req === 'string' ? req : req.postId ?? req.entity;
    if (!id) throw new Error('likeUnlikePost requires `postId` or `entity`');
    const response = await api.put(`/post/boost-like/${id}`);
    return response.data;
  },
  unlikeEntity: async (reqBody: { entity: string; entityType: string }) => {
    const response = await api.delete('/like', { data: reqBody });
    return response.data;
  },
  likeComment: async (commentId: string) => {
    const response = await api.put('/like', { entity: commentId, entityType: 'comment' });
    return response.data;
  },
  unlikeComment: async (commentId: string) => {
    const response = await api.delete('/like', { data: { entity: commentId, entityType: 'comment' } });
    return response.data;
  },
  sendGift: async ({ postId, gift }: { postId: string; gift: string }) => {
    const response = await api.put(`/post/send-gift/${postId}`, { gift });
    return response.data;
  },
};
