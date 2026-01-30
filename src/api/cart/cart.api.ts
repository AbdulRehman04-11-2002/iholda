import { api } from '../client/api';

export const cartApi = {
  placeOrder: async (orderData: any) => {
    const response = await api.post('/user/place-order', orderData);
    return response.data;
  },

  getUserOrders: async () => {
    const response = await api.get('/user/orders');
    return response.data;
  },

  getFriendOrders: async () => {
    const response = await api.get('/user/get-Friend-orders');
    return response.data;
  },

  toggleFriendOrderStatus: async ({
    orderId,
    status,
  }: {
    orderId: string;
    status: 'accepted' | 'rejected';
  }) => {
    const response = await api.put('/user/toggle-friend-order', { orderId, status });
    return response.data;
  },
};

