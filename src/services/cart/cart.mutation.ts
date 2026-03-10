import { useMutation } from '@tanstack/react-query';
import { cartApi } from './cart.api';

export const usePlaceOrderMutation = () =>
  useMutation({
    mutationFn: cartApi.placeOrder,
  });

export const useToggleFriendOrderStatusMutation = () =>
  useMutation({
    mutationFn: cartApi.toggleFriendOrderStatus,
  });

export const useRespondToGiftOrderMutation = () =>
  useMutation({
    mutationFn: cartApi.respondToGiftOrder,
  });
