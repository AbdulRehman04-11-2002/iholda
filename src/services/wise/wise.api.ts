import { api } from '../client/api';
import type {
  WiseCreateRecipientResult,
  WiseRecipientCreateEnvelope,
  WiseRecipientStatus,
  WiseRecipientStatusEnvelope,
  WiseRecipientResendEnvelope,
  WiseResendRecipientResult,
  WiseWithdrawEnvelope,
  WiseWithdrawRequest,
  WiseWithdrawResult,
  WiseWithdrawalsEnvelope,
  WiseWithdrawalsPage,
} from '../../types/WiseTypes';
import type { ApiPagination } from '../../types/ApiTypes';

const defaultPagination: ApiPagination = {
  totalItems: 0,
  perPage: 10,
  totalPages: 1,
  currentPage: 1,
  pagingCounter: 1,
  hasPrevPage: false,
  hasNextPage: false,
  prevPage: null,
  nextPage: null,
};

export const wiseApi = {
  createRecipient: async ({ signal }: { signal?: AbortSignal } = {}): Promise<WiseCreateRecipientResult> => {
    const response = await api.post<WiseRecipientCreateEnvelope>('/wise/recipient', undefined, { signal });
    const payload = response.data;

    return {
      recipientId: payload?.data?.recipientId ?? null,
      message: payload?.msg ?? 'Wise recipient created.',
    };
  },

  getRecipientStatus: async ({
    signal,
  }: {
    signal?: AbortSignal;
  } = {}): Promise<WiseRecipientStatus> => {
    const response = await api.get<WiseRecipientStatusEnvelope>('/wise/recipient/status', { signal });
    const payload = response.data;

    return payload.data;
  },

  resendRecipientSetupEmail: async ({
    signal,
  }: {
    signal?: AbortSignal;
  } = {}): Promise<WiseResendRecipientResult> => {
    const response = await api.post<WiseRecipientResendEnvelope>('/wise/recipient/resend', undefined, { signal });
    const payload = response.data;

    return {
      message: payload?.msg ?? 'Setup email sent.',
    };
  },

  withdraw: async (
    { amount, currency }: WiseWithdrawRequest,
    { signal }: { signal?: AbortSignal } = {}
  ): Promise<WiseWithdrawResult> => {
    const response = await api.post<WiseWithdrawEnvelope>(
      '/wise/withdraw',
      {
        amount,
        currency,
      },
      { signal }
    );
    const payload = response.data;

    return {
      message: payload?.msg ?? 'Withdrawal request submitted.',
    };
  },

  getWithdrawals: async ({
    page = 1,
    limit = 10,
    signal,
  }: {
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {}): Promise<WiseWithdrawalsPage> => {
    const response = await api.get<WiseWithdrawalsEnvelope>('/wise/withdrawals', {
      params: { page, limit },
      signal,
    });
    const payload = response.data;

    return {
      withdrawals: payload?.data ?? [],
      pagination: payload?.total ?? { ...defaultPagination, currentPage: page, perPage: limit },
    };
  },
};
