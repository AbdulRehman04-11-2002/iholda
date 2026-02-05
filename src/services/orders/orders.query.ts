import { useQuery } from '@tanstack/react-query';
import { ordersApi } from './orders.api';
import { ordersKeys } from './orders.keys';

export const useOrderDetailsQuery = (orderId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: ordersKeys.detail(orderId),
    queryFn: async () => {
      const response = await ordersApi.getOrderDetails(orderId as string);

      if (response.status !== 200) {
        throw new Error(response.message || 'Failed to fetch order details');
      }

      return response.orderData;
    },
    enabled: !!orderId && enabled,
  });
