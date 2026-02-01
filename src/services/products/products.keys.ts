export const productsKeys = {
  all: () => ['products'] as const,
  list: (search: string) => [...productsKeys.all(), 'list', search] as const,
  wishlist: () => [...productsKeys.all(), 'wishlist'] as const,
  detail: (productId?: string) => [...productsKeys.all(), 'detail', productId] as const,
};

