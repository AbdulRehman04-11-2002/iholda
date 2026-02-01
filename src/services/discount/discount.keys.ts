export const discountKeys = {
  all: () => ['discount'] as const,
  calculate: (merchantId?: string, userId?: string, metId?: string) =>
    [...discountKeys.all(), 'calculate', merchantId, userId, metId] as const,
};

