export const metKeys = {
  all: () => ['met'] as const,
  recentUsers: () => [...metKeys.all(), 'recent-users'] as const,
  searchAll: (type: string, search: string, productCategory?: string) =>
    [...metKeys.all(), 'searchAll', type, search, productCategory ?? ''] as const,
  recommendedShopping: () => [...metKeys.all(), 'recommendedShopping'] as const,
};
