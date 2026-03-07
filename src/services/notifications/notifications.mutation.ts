import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi } from './notifications.api';
import { notificationsKeys } from './notifications.keys';
import socketService from '../client/Socket';
import { SOCKET_EVENTS } from '../socket/events';

const markNotificationAsReadInCache = (cachedData: any, notificationId: string) => {
  if (!cachedData?.pages || !Array.isArray(cachedData.pages)) {
    return cachedData;
  }

  let hasChanged = false;
  const pages = cachedData.pages.map((page: any) => {
    if (!Array.isArray(page?.data)) {
      return page;
    }

    const data = page.data.map((notification: any) => {
      if (String(notification?._id) !== notificationId) {
        return notification;
      }

      hasChanged = true;
      return {
        ...notification,
        isRead: true,
      };
    });

    return hasChanged ? { ...page, data } : page;
  });

  return hasChanged ? { ...cachedData, pages } : cachedData;
};

export const useMarkNotificationAsReadMutation = (userId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => notificationsApi.markNotificationAsRead(notificationId),
    onMutate: async notificationId => {
      await queryClient.cancelQueries({ queryKey: notificationsKeys.list() });
      const previousNotifications = queryClient.getQueryData(notificationsKeys.list());

      queryClient.setQueryData(notificationsKeys.list(), (cachedData: any) =>
        markNotificationAsReadInCache(cachedData, notificationId)
      );

      return { previousNotifications };
    },
    onError: (_error, _notificationId, context) => {
      if (typeof context?.previousNotifications !== 'undefined') {
        queryClient.setQueryData(notificationsKeys.list(), context.previousNotifications);
      }
    },
    onSuccess: () => {
      socketService.emit(SOCKET_EVENTS.GET_NOTIFICATIONS_COUNT, { userId });
    },
  });
};
