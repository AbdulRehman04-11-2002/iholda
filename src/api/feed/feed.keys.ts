export const feedKeys = {
  all: () => ['feeds'] as const,
  list: (feedType: string) => [...feedKeys.all(), 'list', feedType] as const,
};

