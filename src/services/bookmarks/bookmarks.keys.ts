export const bookmarksKeys = {
  all: () => ['bookmarks'] as const,
  list: (entityType: string) => [...bookmarksKeys.all(), 'list', entityType] as const,
};

