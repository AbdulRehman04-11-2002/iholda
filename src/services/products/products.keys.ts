export const productsKeys = {
  all: () => ['products'] as const,
  list: (search: string) => [...productsKeys.all(), 'list', search] as const,
  joinToSaveProducts: (search: string) =>
    [...productsKeys.all(), 'joinToSaveProducts', search] as const,
  wishlist: () => [...productsKeys.all(), 'wishlist'] as const,
  detail: (productId?: string) => [...productsKeys.all(), 'detail', productId] as const,
  joinToSaveVariant: (variantId?: string) =>
    [...productsKeys.all(), 'joinToSaveVariant', variantId] as const,
  joinToSaveDetails: (joinToSaveId?: string) =>
    [...productsKeys.all(), 'joinToSaveDetails', joinToSaveId] as const,
  // Product Reviews
  reviews: (productId?: string) => [...productsKeys.all(), 'reviews', productId] as const,
};
