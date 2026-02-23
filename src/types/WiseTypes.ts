import type { ApiEnvelope, ApiPagination } from './ApiTypes';

export type WiseRecipientCreateData = {
  recipientId: number;
};

export type WiseRecipientStatus = {
  recipientId: number;
  active: boolean;
  currency: string;
};

export type WiseRecipientCreateEnvelope = ApiEnvelope<WiseRecipientCreateData>;
export type WiseRecipientStatusEnvelope = ApiEnvelope<WiseRecipientStatus>;
export type WiseRecipientResendEnvelope = ApiEnvelope<unknown>;
export type WiseWithdrawEnvelope = ApiEnvelope<unknown>;

export type WiseWithdrawalStatus = 'pending' | 'processing' | 'completed' | 'failed' | string;

export type WiseWithdrawalHistoryItem = {
  _id: string;
  id: string;
  merchant: string;
  amount: number;
  currency: string;
  providerTransferId: string | null;
  status: WiseWithdrawalStatus;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
};

export type WiseWithdrawalsEnvelope = ApiEnvelope<WiseWithdrawalHistoryItem[]> & {
  total?: ApiPagination;
};

export type WiseWithdrawalsPage = {
  withdrawals: WiseWithdrawalHistoryItem[];
  pagination: ApiPagination;
};

export type WiseCreateRecipientResult = {
  recipientId: number | null;
  message: string;
};

export type WiseResendRecipientResult = {
  message: string;
};

export type WiseWithdrawRequest = {
  amount: number;
  currency: string;
};

export type WiseWithdrawResult = {
  message: string;
};
