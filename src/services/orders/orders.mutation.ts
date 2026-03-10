import { useMutation } from '@tanstack/react-query';
import { ordersApi } from './orders.api';

export const useCancelOrderMutation = () =>
  useMutation({
    mutationFn: async (orderId: string) => {
      const response = await ordersApi.cancelOrder(orderId);

      if (response.status !== 200) {
        throw new Error(response.message || 'Failed to cancel order');
      }

      return response;
    },
  });
