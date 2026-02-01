import { api } from '../client/api';

export const categoriesApi = {
  getCategories: async ({ page = 1, limit = 20 }: { page?: number; limit?: number } = {}) => {
    const response = await api.get('/category/', { params: { page, limit } });
    return response.data;
  },
};

