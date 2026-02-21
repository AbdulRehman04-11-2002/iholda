import type { ApiEnvelope } from './ApiTypes';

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
