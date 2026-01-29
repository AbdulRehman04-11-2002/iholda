export const restaurantsKeys = {
  all: () => ['restaurants'] as const,
  menu: (sellerId: string) => [...restaurantsKeys.all(), 'menu', sellerId] as const,
  list: (search: string) => [...restaurantsKeys.all(), 'list', search] as const,
};

