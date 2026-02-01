export const cartKeys = {
  all: () => ['cart'] as const,
  userOrders: () => [...cartKeys.all(), 'userOrders'] as const,
  friendOrders: () => [...cartKeys.all(), 'friendOrders'] as const,
};

