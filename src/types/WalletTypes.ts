import type { ApiPagination } from './ApiTypes';

export type WalletActor = {
  _id?: string;
  userName?: string | null;
  photo?: string | null;
};

export type WalletTransactionUser = {
  _id?: string;
  userName?: string | null;
  photo?: string | null;
};

export type WalletTransactionItem = {
  _id?: string;
  itemId?: string;
  name?: string;
  image?: string;
  photo?: string;
  quantity?: number;
  price?: number;
};

export type WalletTransaction = {
  _id?: string;
  orderNumber?: string | number;
  buyerName?: string;
  buyer?: WalletTransactionUser | string;
  user?: WalletTransactionUser | string;
  items?: WalletTransactionItem[];
  createdAt?: string;
};

export type WalletCommissionOrder = {
  _id?: string;
  orderNumber?: string;
  user?: WalletTransactionUser | string;
  items?: WalletTransactionItem[];
  createdAt?: string;
  updatedAt?: string;
};

export type CommissionLedgerEntry = {
  _id: string;
  id?: string;
  merchant?: string | WalletActor | null;
  liveSeller?: WalletActor | null;
  transaction?: string | WalletTransaction | null;
  order?: string | WalletCommissionOrder | null;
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

export type CommissionHistoryFilters = {
  startDate?: string;
  endDate?: string;
  status?: 'pending' | 'credit';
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
  totalPending?: number;
};

export type CommissionSummaryEnvelope = {
  statusCode: number;
  message: string;
  data: CommissionSummary;
};
