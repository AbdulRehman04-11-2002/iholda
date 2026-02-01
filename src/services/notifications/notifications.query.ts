import { useInfiniteQuery } from '@tanstack/react-query';
import { notificationsApi } from './notifications.api';
import { notificationsKeys } from './notifications.keys';

export const useNotificationsInfiniteQuery = () =>
  useInfiniteQuery({
    queryKey: notificationsKeys.list(),
    queryFn: ({ pageParam = 1 }) => notificationsApi.fetchNotifications(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage?.nextPage ?? undefined,
  });

