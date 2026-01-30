import { useInfiniteQuery } from '@tanstack/react-query';
import { usersApi } from './users.api';
import { usersKeys } from './users.keys';

export const useSearchUsersInfiniteQuery = ({
  searchText,
  enabled = true,
}: {
  searchText: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: usersKeys.search(searchText),
    queryFn: ({ pageParam = 1 }) =>
      usersApi.searchUsers({
        searchText,
        page: pageParam as number,
      }),
    initialPageParam: 1,
    getNextPageParam: lastPage =>
      lastPage?.pagination?.hasNextPage ? lastPage.pagination.nextPage : undefined,
    enabled,
  });

