import { api } from '../client/api';

export const bookmarksApi = {
  getBookmarks: async ({
    entityType,
    page = 1,
    limit = 10,
  }: {
    entityType: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await api.get('/bookmark/', { params: { entityType, page, limit } });
    return response.data;
  },

  addBookmark: async ({ entity, entityType }: { entity: string; entityType: string }) => {
    const response = await api.post('/bookmark', { entity, entityType });
    return response.data;
  },

  removeBookmark: async ({ entity, entityType }: { entity: string; entityType: string }) => {
    const response = await api.delete('/bookmark', { data: { entity, entityType } });
    return response.data;
  },
};

