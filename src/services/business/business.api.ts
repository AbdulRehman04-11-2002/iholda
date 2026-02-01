import { api } from '../client/api';

export const businessApi = {
  getLinkedBusinesses: async (): Promise<any> => {
    const response = await api.get('/user/linked-businesses');
    return response.data;
  },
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
