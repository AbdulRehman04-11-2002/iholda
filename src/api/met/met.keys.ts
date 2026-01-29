export const metKeys = {
  all: () => ['met'] as const,
  recentUsers: () => [...metKeys.all(), 'recent-users'] as const,
};

