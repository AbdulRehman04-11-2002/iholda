import { api } from '../client/api';
import type { FollowingListResponse } from '../../types/SocialTypes';

export const momentsApi = {
  createMetMultipart: async (formData: FormData) => {
    const response = await api.post('/met', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  postMeetupFromQr: async ({ queryId }: { queryId: string }) => {
    const response = await api.get('/user/qr', { params: { q: queryId } });
    return response.data;
  },

  createMet: async (reqBody: any) => {
    const response = await api.post('/met/', reqBody);
    return response.data;
  },

  attemptQuiz: async (reqBody: any) => {
    const response = await api.post('/quiz/attempt/', reqBody);
    return response.data;
  },

  getQuiz: async (quizId: string) => {
    const response = await api.get(`/quiz/${quizId}`);
    return response.data;
  },

  getFollowingList: async ({
    page = 1,
    limit = 10,
    search,
  }: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<FollowingListResponse> => {
    const response = await api.get<FollowingListResponse>('/social/following-list', {
      params: {
        page,
        limit,
        ...(search ? { search } : null),
      },
    });
    return response.data;
  },
};
