import { api } from '../client/api';

export const discountApi = {
  calculateDiscount: async ({
    merchantId,
    userId,
    metId,
  }: {
    merchantId: string;
    userId?: string;
    metId?: string;
  }): Promise<any> => {
    const response = await api.post('/user/calculate-discount', {
      merchantId,
      userId: userId ?? null,
      metId: metId ?? null,
    });
    return response.data;
  },
};
