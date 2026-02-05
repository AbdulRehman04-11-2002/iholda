export const businessKeys = {
  all: () => ['business'] as const,
  linkedBusinesses: () => [...businessKeys.all(), 'linkedBusinesses'] as const,
};
