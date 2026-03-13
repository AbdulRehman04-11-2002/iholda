import { api } from '../client/api';
import type {
  CommissionHistoryEnvelope,
  CommissionHistoryFilters,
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
  totalPending: 0,
};

export const walletApi = {
  getCommissionHistory: async ({
    page = 1,
    limit = 10,
    startDate,
    endDate,
    status,
    signal,
  }: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    status?: CommissionHistoryFilters['status'];
    signal?: AbortSignal;
  } = {}) => {
    const params: { page: number; limit: number } & CommissionHistoryFilters = {
      page,
      limit,
    };
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    if (status) params.status = status;

    const response = await api.get<CommissionHistoryEnvelope>('/wallet/commission-history', {
      params,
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
