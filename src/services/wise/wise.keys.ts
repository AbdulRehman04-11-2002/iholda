export const wiseKeys = {
  all: () => ['wise'] as const,
  recipientStatus: () => [...wiseKeys.all(), 'recipient-status'] as const,
  withdrawals: () => [...wiseKeys.all(), 'withdrawals'] as const,
  withdrawalsList: (limit = 10) => [...wiseKeys.withdrawals(), { limit }] as const,
};
