import { api } from '../client/api';
import type {
  FeedPage,
  FeedPostByIdResponse,
  FeedResponse,
  FeedReviewType,
} from '../../types/FeedTypes';
import type { CommentsResponse } from '../../types/CommentTypes';
import type {
  LikeUnlikePostResponse,
  BookmarkResponse,
  AddCommentResponse,
} from '../../types/PostActionTypes';

export const feedApi = {
  getFeed: async ({
    pageParam = 1,
    feedType = '',
  }: {
    pageParam?: number;
    feedType?: string;
  }): Promise<FeedPage> => {
    const response = await api.get<FeedResponse>('/post/', {
      params: { page: pageParam, feedType },
    });

    const pagination = response.data.data.pagination;

    return {
      posts: response.data.data.posts,
      nextPage: pagination.nextPage,
      hasNextPage: pagination.hasNextPage,
      pagination,
    };
  },
  getPostById: async (postId: string): Promise<FeedPostByIdResponse> => {
    const response = await api.get<FeedPostByIdResponse>(`/post/${postId}`);
    return response.data;
  },
  getReviewPosts: async ({
    type,
    entityId,
    postId,
    pageParam = 1,
    limit = 10,
    signal,
  }: {
    type: FeedReviewType;
    entityId: string;
    postId: string;
    pageParam?: number;
    limit?: number;
    signal?: AbortSignal;
  }): Promise<FeedPage> => {
    const response = await api.get<FeedResponse>(`/post/reviews/${type}/${entityId}`, {
      params: { postId, page: pageParam, limit },
      signal,
    });

    const pagination = response.data.data.pagination;

    return {
      posts: response.data.data.posts,
      nextPage: pagination.nextPage,
      hasNextPage: pagination.hasNextPage,
      pagination,
    };
  },
  sharePost: async (reqBody: { postId: string; receiver: string }) => {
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
  bookmark: async (reqBody: { entity: string; entityType: string }): Promise<BookmarkResponse> => {
    const response = await api.post<BookmarkResponse>('/bookmark/', reqBody);
    return response.data;
  },
  unBookmark: async (reqBody: {
    entity: string;
    entityType: string;
  }): Promise<BookmarkResponse> => {
    const response = await api.delete<BookmarkResponse>('/bookmark', { data: reqBody });
    return response.data;
  },
  getPostComments: async ({
    postId,
    parentId,
  }: {
    postId: string;
    parentId?: string;
  }): Promise<CommentsResponse> => {
    const response = await api.get<CommentsResponse>(`/comments/${postId}`, {
      params: parentId ? { parent: parentId } : undefined,
    });
    return response.data;
  },
  addComment: async (reqBody: { post: string; parent?: string; text: string }) => {
    const response = await api.post<AddCommentResponse>('/comments', reqBody);
    return response.data;
  },
  likeUnlikePost: async (req: { postId?: string; entity?: string } | string) => {
    const id = typeof req === 'string' ? req : req.postId ?? req.entity;
    if (!id) throw new Error('likeUnlikePost requires `postId` or `entity`');
    const response = await api.put<LikeUnlikePostResponse>(`/post/boost-like/${id}`);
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
    const response = await api.delete('/like', {
      data: { entity: commentId, entityType: 'comment' },
    });
    return response.data;
  },
  sendGift: async ({ postId, gift }: { postId: string; gift: string }) => {
    const response = await api.put(`/post/send-gift/${postId}`, { gift });
    return response.data;
  },
};
