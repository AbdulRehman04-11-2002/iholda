import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { wiseApi } from './wise.api';
import { wiseKeys } from './wise.keys';
import type { WiseWithdrawalsPage } from '../../types/WiseTypes';

const WISE_STALE_TIME_MS = 30 * 1000;

export const useWiseRecipientStatusQuery = (enabled = true) =>
  useQuery({
    queryKey: wiseKeys.recipientStatus(),
    queryFn: ({ signal }) => wiseApi.getRecipientStatus({ signal }),
    enabled,
    staleTime: WISE_STALE_TIME_MS,
  });

export const useWiseWithdrawalsInfiniteQuery = ({
  enabled = true,
  limit = 10,
}: {
  enabled?: boolean;
  limit?: number;
} = {}) =>
  useInfiniteQuery<WiseWithdrawalsPage>({
    queryKey: wiseKeys.withdrawalsList(limit),
    queryFn: ({ pageParam = 1, signal }) =>
      wiseApi.getWithdrawals({
        page: pageParam as number,
        limit,
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage.pagination.hasNextPage ? (lastPage.pagination.nextPage ?? undefined) : undefined,
    enabled,
    staleTime: WISE_STALE_TIME_MS,
  });
