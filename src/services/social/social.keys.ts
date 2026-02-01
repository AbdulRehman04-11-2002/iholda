export const socialKeys = {
  all: () => ['social'] as const,
  following: () => [...socialKeys.all(), 'following'] as const,
};

