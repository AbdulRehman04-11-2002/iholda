import { useMutation } from '@tanstack/react-query';
import { metApi } from './met.api';

export const useDeleteMetMutation = () =>
  useMutation({
    mutationFn: metApi.deleteMet,
  });

export const useUpdateMetDiscountMutation = () =>
  useMutation({
    mutationFn: metApi.updateMetDiscount,
  });

