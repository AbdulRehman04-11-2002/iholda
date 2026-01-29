import { api } from '../client/api';

export const usersApi = {
  searchUsers: async ({ searchText, page = 1 }: { searchText: string; page?: number }) => {
    const response = await api.get('/user/suggestions', {
      params: { search: searchText, page, showAll: 1 },
    });

    const payload = response.data;
    const data = payload?.data ?? payload;

    if (Array.isArray(data?.data) && data?.pagination) {
      return data;
    }

    if (Array.isArray(data?.users) && data?.pagination) {
      return { data: data.users, pagination: data.pagination };
    }

    if (Array.isArray(data?.data)) {
      return { data: data.data, pagination: data?.pagination };
    }

    return { data: [], pagination: data?.pagination ?? payload?.pagination };
  },
};

