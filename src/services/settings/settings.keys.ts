export const settingsKeys = {
  all: () => ['settings'] as const,
  invitees: () => [...settingsKeys.all(), 'invitees'] as const,
};

