import { useQuery } from '@tanstack/react-query';
import { cartApi } from './cart.api';
import { cartKeys } from './cart.keys';

export const useUserOrdersQuery = () =>
  useQuery({
    queryKey: cartKeys.userOrders(),
    queryFn: async () => {
      const response: any = await cartApi.getUserOrders();
      return response?.data ?? response;
    },
  });

export const useUserOrdersByRestaurantQuery = (restaurantId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: cartKeys.userOrdersByRestaurant(restaurantId),
    queryFn: async () => {
      const response: any = await cartApi.getUserOrdersByRestaurant(restaurantId!);
      return response?.data ?? response;
    },
    enabled: !!restaurantId && enabled,
  });

export const useFriendOrdersQuery = () =>
  useQuery({
    queryKey: cartKeys.friendOrders(),
    queryFn: async () => {
      const response: any = await cartApi.getFriendOrders();
      return response?.data?.friendOrderRequests ?? response?.friendOrderRequests ?? response;
    },
  });

