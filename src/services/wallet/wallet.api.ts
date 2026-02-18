import { api } from '../client/api';
import type {
  CommissionHistoryEnvelope,
  CommissionSummaryEnvelope,
  CommissionSummary,
} from '../../types/WalletTypes';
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

const defaultCommissionSummary: CommissionSummary = {
  totalCredited: 0,
  totalReversed: 0,
  transactionCount: 0,
  netCommission: 0,
};

export const walletApi = {
  getCommissionHistory: async ({
    page = 1,
    limit = 10,
    signal,
  }: {
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {}) => {
    const response = await api.get<CommissionHistoryEnvelope>('/wallet/commission-history', {
      params: { page, limit },
      signal,
    });
    const payload = response.data;

    return {
      commissions: payload?.data?.commissions ?? [],
      pagination: payload?.data?.pagination ?? defaultPagination,
    };
  },

  getCommissionSummary: async ({ signal }: { signal?: AbortSignal } = {}) => {
    const response = await api.get<CommissionSummaryEnvelope>('/wallet/commission-summary', {
      signal,
    });
    const payload = response.data;

    return payload?.data ?? defaultCommissionSummary;
  },
};
