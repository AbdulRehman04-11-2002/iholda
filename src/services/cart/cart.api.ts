import { api } from '../client/api';
import type { ApiEnvelope } from '../../types/ApiTypes';
import type { ProductVariant, Product } from '../../types/ProductTypes';

export const cartApi = {
  placeOrder: async (orderData: any) => {
    const response = await api.post('/user/place-order', orderData);
    return response.data;
  },

  getUserOrders: async () => {
    const response = await api.get('/user/orders');
    return response.data;
  },

  getUserOrdersByRestaurant: async (restaurantId: string) => {
    const response = await api.get(`/user/orders?restaurantId=${restaurantId}`);
    return response.data;
  },

  getFriendOrders: async () => {
    const response = await api.get<{
      statusCode: number;
      message: string;
      data: {
        friendOrderRequests: {
          friendsOrders: Array<{
            _id: string;
            sender: { userName: string; photo: string | null };
            variants: ProductVariant & { product: Product };
          }>;
          pagination: {
            totalItems: number;
            perPage: number;
            currentPage: number;
            totalPages: number;
            pagingCounter: number;
            hasPrevPage: boolean;
            hasNextPage: boolean;
            prevPage: number | null;
            nextPage: number | null;
          };
        };
      };
    }>('/user/get-friend-orders');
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

  respondToGiftOrder: async ({
    orderId,
    status,
    deliveryAddress,
  }: {
    orderId: string;
    status: 'accept' | 'reject';
    deliveryAddress: string;
  }) => {
    const response = await api.post('/user/gift-order/respond', {
      orderId,
      status,
      deliveryAddress,
    });
    return response.data;
  },
};
