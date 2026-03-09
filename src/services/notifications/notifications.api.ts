import { api } from '../client/api';

export const notificationsApi = {
  fetchNotifications: async (page = 1) => {
    const response = await api.get('/notification', { params: { page } });
    const payload = response.data as any;
    const pagination = payload?.data?.pagination ?? payload?.pagination ?? {};
    const serverCurrentPage = Number(pagination?.currentPage);

    return {
      data: payload?.data?.data ?? payload?.data ?? [],
      nextPage: pagination?.nextPage ?? null,
      currentPage: Number.isFinite(serverCurrentPage) ? serverCurrentPage : page,
      requestedPage: page,
      totalPages: pagination?.totalPages ?? null,
      hasNextPage: pagination?.hasNextPage ?? null,
    };
  },
  markNotificationAsRead: async (notificationId: string) => {
    const response = await api.put(`/notification/read/${notificationId}`);
    return response.data;
  },
};
