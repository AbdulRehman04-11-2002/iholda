import { useMutation } from '@tanstack/react-query';
import { paymentsApi } from './payments.api';

export const useCreatePaymentIntentMutation = () =>
  useMutation({
    mutationFn: paymentsApi.createPaymentIntent,
  });

export const useInitiatePaystackPaymentMutation = () =>
  useMutation({
    mutationFn: paymentsApi.initiatePaystackPayment,
  });

export const useVerifyPaystackPaymentMutation = () =>
  useMutation({
    mutationFn: paymentsApi.verifyPaystackPayment,
  });
