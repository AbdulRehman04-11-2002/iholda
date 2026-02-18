import type { ApiPagination } from './ApiTypes';

export type WalletTransactionUser = {
  userName?: string;
};

export type WalletTransactionItem = {
  name?: string;
  image?: string;
};

export type WalletTransaction = {
  _id?: string;
  orderNumber?: string | number;
  buyerName?: string;
  buyer?: WalletTransactionUser;
  user?: WalletTransactionUser;
  items?: WalletTransactionItem[];
  createdAt?: string;
};

export type CommissionLedgerEntry = {
  _id: string;
  merchant: string;
  transaction?: string | WalletTransaction | null;
  orderNumber?: string | null;
  amount: number;
  commissionPercentage: number;
  commissionAmount: number;
  currencyUnit?: string;
  status?: string;
  creditedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CommissionHistoryEnvelope = {
  statusCode: number;
  message: string;
  data: {
    commissions: CommissionLedgerEntry[];
    pagination: ApiPagination;
  };
};

export type CommissionSummary = {
  totalCredited: number;
  totalReversed: number;
  transactionCount: number;
  netCommission: number;
};

export type CommissionSummaryEnvelope = {
  statusCode: number;
  message: string;
  data: CommissionSummary;
};
