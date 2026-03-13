import type { CommissionHistoryFilters } from '../../types/WalletTypes';

export const walletKeys = {
  all: () => ['wallet'] as const,
  commissionSummary: () => [...walletKeys.all(), 'commission-summary'] as const,
  commissionHistory: (page = 1, limit = 10, filters: CommissionHistoryFilters = {}) =>
    [
      ...walletKeys.all(),
      'commission-history',
      page,
      limit,
      filters.startDate ?? null,
      filters.endDate ?? null,
      filters.status ?? null,
    ] as const,
};
