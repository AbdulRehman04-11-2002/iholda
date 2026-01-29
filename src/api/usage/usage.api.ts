import { api } from '../client/api';

export const usageApi = {
  minsUsageIncrementInfluence: async (userId: string): Promise<any> => {
    const response = await api.put(`/user/add-influence/${userId}`);
    return response.data;
  },
};

