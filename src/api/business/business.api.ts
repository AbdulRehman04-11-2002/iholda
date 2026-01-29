import { api } from '../client/api';

export const businessApi = {
  linkBusiness: async ({ businessId }: { businessId: string }): Promise<any> => {
    const response = await api.put(`/user/link-business/${businessId}`);
    return response.data;
  },
  unlinkBusiness: async ({
    userId,
    businessId,
  }: {
    userId: string;
    businessId: string;
  }): Promise<any> => {
    const response = await api.put('/user/unlink-business', { userId, businessId });
    return response.data;
  },
};

