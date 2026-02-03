export const restaurantsKeys = {
  all: () => ['restaurants'] as const,
  menu: (sellerId: string) => [...restaurantsKeys.all(), 'menu', sellerId] as const,
  list: (search: string) => [...restaurantsKeys.all(), 'list', search] as const,
  detail: (shopId?: string) => [...restaurantsKeys.all(), 'detail', shopId] as const,
  nearby: (latitude?: number, longitude?: number) =>
    [...restaurantsKeys.all(), 'nearby', latitude, longitude] as const,
};
