import { useQuery } from '@tanstack/react-query';
import { walletApi } from './wallet.api';
import { walletKeys } from './wallet.keys';
import type { CommissionHistoryFilters } from '../../types/WalletTypes';

const COMMISSION_STALE_TIME_MS = 30 * 1000;

export const useCommissionHistoryQuery = (
  page = 1,
  limit = 10,
  filtersOrEnabled: CommissionHistoryFilters | boolean = {},
  enabled = true
) => {
  const filters = typeof filtersOrEnabled === 'boolean' ? {} : filtersOrEnabled;
  const isEnabled = typeof filtersOrEnabled === 'boolean' ? filtersOrEnabled : enabled;

  return useQuery({
    queryKey: walletKeys.commissionHistory(page, limit, filters),
    queryFn: ({ signal }) =>
      walletApi.getCommissionHistory({
        page,
        limit,
        startDate: filters.startDate,
        endDate: filters.endDate,
        status: filters.status,
        signal,
      }),
    enabled: isEnabled,
    staleTime: COMMISSION_STALE_TIME_MS,
    refetchInterval: COMMISSION_STALE_TIME_MS,
    refetchIntervalInBackground: true,
  });
};

export const useCommissionSummaryQuery = (enabled = true) =>
  useQuery({
    queryKey: walletKeys.commissionSummary(),
    queryFn: ({ signal }) => walletApi.getCommissionSummary({ signal }),
    enabled,
    staleTime: COMMISSION_STALE_TIME_MS,
    refetchInterval: COMMISSION_STALE_TIME_MS,
    refetchIntervalInBackground: true,
  });
