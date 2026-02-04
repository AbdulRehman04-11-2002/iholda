export const cartKeys = {
  all: () => ['cart'] as const,
  userOrders: () => [...cartKeys.all(), 'userOrders'] as const,
  userOrdersByRestaurant: (restaurantId: string | undefined) =>
    [...cartKeys.all(), 'userOrdersByRestaurant', restaurantId] as const,
  friendOrders: () => [...cartKeys.all(), 'friendOrders'] as const,
};

