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
};

