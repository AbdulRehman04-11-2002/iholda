import { useInfiniteQuery } from '@tanstack/react-query';
import { notificationsApi } from './notifications.api';
import { notificationsKeys } from './notifications.keys';

export const useNotificationsInfiniteQuery = () =>
  useInfiniteQuery({
    queryKey: notificationsKeys.list(),
    queryFn: ({ pageParam = 1 }) => notificationsApi.fetchNotifications(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, allPages: any[]) => {
      if (!lastPage) return undefined;
      if (lastPage?.hasNextPage === false) return undefined;

      const nextPage = Number(lastPage?.nextPage);
      if (Number.isFinite(nextPage) && nextPage > 0) {
        const alreadyFetched = allPages.some(
          page =>
            Number(page?.requestedPage) === nextPage || Number(page?.currentPage) === nextPage
        );
        return alreadyFetched ? undefined : nextPage;
      }

      const currentPage = Number(lastPage?.requestedPage ?? lastPage?.currentPage);
      const totalPages = Number(lastPage?.totalPages);
      if (
        Number.isFinite(currentPage) &&
        Number.isFinite(totalPages) &&
        currentPage < totalPages
      ) {
        return currentPage + 1;
      }

      return undefined;
    },
  });
