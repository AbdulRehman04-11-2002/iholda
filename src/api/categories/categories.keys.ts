export const categoriesKeys = {
  all: () => ['categories'] as const,
  list: (page: number, limit: number) => [...categoriesKeys.all(), 'list', page, limit] as const,
};

