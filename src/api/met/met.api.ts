import { api } from '../client/api';

export const metApi = {
  getRecentMets: async (): Promise<any> => {
    const response = await api.get('/met/recent-users');
    return response.data;
  },
  updateMetDiscount: async (metId: string): Promise<any> => {
    const response = await api.put(`/met/discount/${metId}`);
    return response.data;
  },
  deleteMet: async (metId: string) => {
    const response = await api.delete(`/met/${metId}`);
    return response.data;
  },
  searchAll: async ({
    type,
    page = 1,
    limit = 10,
    search,
    productCategory,
    signal,
  }: {
    type: string;
    page?: number;
    limit?: number;
    search?: string;
    productCategory?: string;
    signal?: AbortSignal;
  }) => {
    const response = await api.get('/met/all', {
      params: {
        type,
        page,
        limit,
        ...(search ? { search } : undefined),
        ...(productCategory ? { productCategory } : undefined),
      },
      signal,
    });
    return response.data;
  },
};
