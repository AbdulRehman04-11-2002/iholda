import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';

export const paymentsApi = {
  createPaymentIntent: async ({
    amount,
    currency,
  }: {
    amount: number;
    currency: string;
  }): Promise<{
    status: boolean;
    msg: string | number;
    data?: {
      clientSecret: string;
      paymentIntentId: string;
      amount: number;
      currency: string;
      status: string;
    };
  }> => {
    try {
      const response = await api.post('/stripe/create-payment-intent', {
        amount,
        currency: currency.toLowerCase(),
      });
      return response.data;
    } catch (error) {
      return {
        status: false,
        msg: getApiErrorMessage(error),
      };
    }
  },

  initiatePaystackPayment: async ({
    amount,
    currency,
  }: {
    amount: number;
    currency: string;
  }): Promise<{
    statusCode: number;
    message: string;
    data?: {
      paymentId: string;
      reference: string;
      authorizationUrl: string;
    };
  }> => {
    try {
      const response = await api.post('/paystack/initiate', {
        amount,
        currency: currency.toUpperCase(),
      });
      return response.data;
    } catch (error) {
      return {
        statusCode: axios.isAxiosError(error) ? (error.response?.data as any)?.statusCode ?? 500 : 500,
        message: getApiErrorMessage(error),
      };
    }
  },

  verifyPaystackPayment: async (
    reference: string
  ): Promise<{
    status: boolean;
    message: string;
    data?: any;
  }> => {
    try {
      const response = await api.get(`/paystack/verify/${reference}`);
      return response.data;
    } catch (error) {
      return {
        status: false,
        message: getApiErrorMessage(error),
      };
    }
  },

  initiateKorapayPayment: async ({
    amount,
    currency,
    type,
    metadata,
  }: {
    amount: number;
    currency: string;
    type: string;
    metadata: {
      orderId: string;
      description: string;
    };
  }): Promise<{
    statusCode: number;
    message: string;
    data?: {
      paymentId?: string;
      reference?: string;
      checkoutUrl?: string;
      code?: number;
      msg?: string;
      status?: boolean;
      data?: string;
    };
  }> => {
    try {
      const response = await api.post('/korapay/initiate', {
        amount,
        currency: currency.toUpperCase(),
        type,
        metadata,
      });
      return response.data;
    } catch (error) {
      return {
        statusCode: axios.isAxiosError(error) ? (error.response?.data as any)?.statusCode ?? 500 : 500,
        message: getApiErrorMessage(error),
      };
    }
  },

  verifyKorapayPayment: async (
    reference: string
  ): Promise<{
    status: boolean;
    message: string;
    data?: any;
  }> => {
    try {
      const response = await api.get(`/korapay/verify/${reference}`);
      return response.data;
    } catch (error) {
      return {
        status: false,
        message: getApiErrorMessage(error),
      };
    }
  },
};
