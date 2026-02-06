import { useMutation } from '@tanstack/react-query';
import { productsApi } from './products.api';

export const useAddToWishListMutation = () =>
  useMutation({
    mutationFn: productsApi.addToWishList,
  });

export const useRemoveFromWishListMutation = () =>
  useMutation({
    mutationFn: productsApi.removeFromWishList,
  });

export const useGetJoinToSaveForVariantMutation = () =>
  useMutation({
    mutationFn: productsApi.getJoin2SaveForVariant,
  });

export const useJoinToSaveGroupMutation = () =>
  useMutation({
    mutationFn: ({ joinToSaveId, shopId }: { joinToSaveId: string; shopId: string }) =>
      productsApi.joinToSaveGroup(joinToSaveId, shopId),
  });

export const useLeaveJoinToSaveMutation = () =>
  useMutation({
    mutationFn: (joinToSaveId: string) => productsApi.leaveJoin2Save(joinToSaveId),
  });
