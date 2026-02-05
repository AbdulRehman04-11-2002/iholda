export const ordersKeys = {
  all: () => ['orders'] as const,
  detail: (orderId?: string) => [...ordersKeys.all(), 'detail', orderId] as const,
};
