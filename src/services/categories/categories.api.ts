import { api } from '../client/api';
import type { CategoryListResponse } from '../../types/CategoryTypes';

export const categoriesApi = {
  getCategories: async ({
    page = 1,
    limit = 20,
  }: {
    page?: number;
    limit?: number;
  } = {}): Promise<CategoryListResponse> => {
    const response = await api.get<CategoryListResponse>('/category/', { params: { page, limit } });
    return response.data;
  },
};
