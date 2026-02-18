import { useQuery } from '@tanstack/react-query';
import { walletApi } from './wallet.api';
import { walletKeys } from './wallet.keys';

const COMMISSION_STALE_TIME_MS = 30 * 1000;

export const useCommissionHistoryQuery = (page = 1, limit = 10, enabled = true) =>
  useQuery({
    queryKey: walletKeys.commissionHistory(page, limit),
    queryFn: ({ signal }) => walletApi.getCommissionHistory({ page, limit, signal }),
    enabled,
    staleTime: COMMISSION_STALE_TIME_MS,
    refetchInterval: COMMISSION_STALE_TIME_MS,
    refetchIntervalInBackground: true,
  });

export const useCommissionSummaryQuery = (enabled = true) =>
  useQuery({
    queryKey: walletKeys.commissionSummary(),
    queryFn: ({ signal }) => walletApi.getCommissionSummary({ signal }),
    enabled,
    staleTime: COMMISSION_STALE_TIME_MS,
    refetchInterval: COMMISSION_STALE_TIME_MS,
    refetchIntervalInBackground: true,
  });
