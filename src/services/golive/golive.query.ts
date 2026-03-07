import { useInfiniteQuery } from '@tanstack/react-query';
import { goLiveApi } from './golive.api';
import { goLiveKeys } from './golive.keys';

export const useRewardLogsInfiniteQuery = (limit = 10) =>
  useInfiniteQuery({
    queryKey: goLiveKeys.rewardLogs(limit),
    queryFn: ({ pageParam = 1 }) =>
      goLiveApi.getRewardLogs({ page: pageParam as number, limit }),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      const pagination = lastPage?.data?.pagination;
      if (!pagination?.hasNextPage) return undefined;
      return pagination?.nextPage ?? undefined;
    },
  });

