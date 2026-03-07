export const goLiveKeys = {
  all: () => ['goLive'] as const,
  rewardLogs: (limit = 10) => [...goLiveKeys.all(), 'reward-logs', limit] as const,
};

