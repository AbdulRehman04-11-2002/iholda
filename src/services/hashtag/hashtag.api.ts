import { api } from '../client/api';

export const hashtagApi = {
  createHashtag: async ({ name }: { name: string }) => {
    const response = await api.post('/hashtag', { name });
    return response.data;
  },
  getHashtags: async ({ name }: { name: string }) => {
    const response = await api.get(`/hashtag/${name}`);
    return response.data;
  },
  getAllHashtags: async () => {
    const response = await api.get('/hashtag');
    return response.data;
  },
};

