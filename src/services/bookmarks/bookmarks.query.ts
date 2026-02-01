import { useInfiniteQuery } from '@tanstack/react-query';
import { bookmarksApi } from './bookmarks.api';
import { bookmarksKeys } from './bookmarks.keys';

export const useEntityBookmarksInfiniteQuery = ({
  entityType,
  enabled = true,
}: {
  entityType: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: bookmarksKeys.list(entityType),
    queryFn: async ({ pageParam = 1 }) => {
      const response: any = await bookmarksApi.getBookmarks({
        entityType,
        page: pageParam as number,
        limit: 10,
      });
      return {
        data: response?.data?.bookmark ?? response?.data ?? [],
        pagination: response?.data?.pagination,
        nextPage: response?.data?.pagination?.hasNextPage ? (pageParam as number) + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled,
  });
