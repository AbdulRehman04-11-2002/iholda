import { api } from '../client/api';

export const notificationsApi = {
  fetchNotifications: async (page = 1) => {
    const response = await api.get('/notification', { params: { page } });
    const payload = response.data as any;

    return {
      data: payload?.data?.data ?? payload?.data ?? [],
      nextPage: payload?.data?.pagination?.nextPage ?? null,
    };
  },
};

