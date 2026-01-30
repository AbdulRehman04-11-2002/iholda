import axios from 'axios';
import { api } from '../client/api';
import { getApiErrorMessage } from '../client/error';

export const settingsApi = {
  changePassword: async ({
    oldPassword,
    newPassword,
    confirmPassword,
  }: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    const response = await api.put('/auth/change-password', {
      oldPassword,
      newPassword,
      confirmPassword,
    });
    return response.data;
  },

  deactivateAccount: async () => {
    const response = await api.put('/user/deactivate');
    return response.data;
  },

  deleteAccount: async () => {
    try {
      const response = await api.delete('/user/remove-account');
      return { success: true, data: response.data };
    } catch (error) {
      const data = axios.isAxiosError(error) ? (error.response?.data as any) : undefined;
      const message =
        data?.message ?? data?.msg ?? getApiErrorMessage(error, 'Failed to delete account');
      return { success: false, error: message };
    }
  },

  logout: async (reqBody: any, accessToken?: string) => {
    const response = await api.post('/auth/logout', reqBody, accessToken ? { headers: { accessToken } } : undefined);
    return response.data;
  },

  getInvitees: async () => {
    const response = await api.get('/user/invitees');
    return response.data;
  },

  setPaymentAccount: async ({
    number,
    paymentDefault,
    confirmNumber,
    previousAccounts,
  }: {
    number: string;
    paymentDefault: string;
    confirmNumber: string;
    previousAccounts: any[];
  }) => {
    const response = await api.post('/user/payment-accounts', {
      linkedPaymentAccounts: [
        ...previousAccounts,
        { number, default: paymentDefault, confirmNumber },
      ],
    });
    return response.data;
  },
};

