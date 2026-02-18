export const walletKeys = {
  all: () => ['wallet'] as const,
  commissionSummary: () => [...walletKeys.all(), 'commission-summary'] as const,
  commissionHistory: (page = 1, limit = 10) =>
    [...walletKeys.all(), 'commission-history', page, limit] as const,
};
