export const plasticKeys = {
  all: () => ['plastic'] as const,
  agentCount: (agentId?: string) => [...plasticKeys.all(), 'agentCount', agentId] as const,
  upcoming: (locationId?: string | number) => [...plasticKeys.all(), 'upcoming', locationId] as const,
};

