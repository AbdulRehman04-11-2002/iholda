export const wiseKeys = {
  all: () => ['wise'] as const,
  recipientStatus: () => [...wiseKeys.all(), 'recipient-status'] as const,
};
