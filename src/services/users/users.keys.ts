export const usersKeys = {
  all: () => ['users'] as const,
  search: (searchText: string) => [...usersKeys.all(), 'search', searchText] as const,
};

