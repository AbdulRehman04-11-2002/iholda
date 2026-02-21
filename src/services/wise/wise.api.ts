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
} from '../../types/WiseTypes';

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
};
