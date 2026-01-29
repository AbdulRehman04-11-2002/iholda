import { useInfiniteQuery } from '@tanstack/react-query';
import { feedApi } from './feed.api';
import { feedKeys } from './feed.keys';

export const useFeedInfiniteQuery = ({ feedType }: { feedType: string }) =>
  useInfiniteQuery({
    queryKey: feedKeys.list(feedType),
    queryFn: ({ pageParam = 1 }) =>
      feedApi.getFeed({ pageParam, feedType }),
    initialPageParam: 1,
    getNextPageParam: lastPage => (lastPage?.hasNextPage ? lastPage.nextPage : undefined),
  });
