import { api } from '../client/api';

export const ordersApi = {
  getOrderDetails: async (orderId: string) => {
    const response = await api.get(`/user/get-order/${orderId}`);
    const payload = response.data;
    return {
      message: payload?.message ?? payload?.msg,
      status: payload?.statusCode ?? payload?.status,
      orderData: payload?.data?.order ?? payload?.data,
    };
  },

  cancelOrder: async (orderId: string) => {
    const response = await api.post(`/user/cancel-order/${orderId}`);
    const payload = response.data;

    return {
      message: payload?.message ?? payload?.msg,
      status: payload?.statusCode ?? payload?.status,
      data: payload?.data,
    };
  },
};
