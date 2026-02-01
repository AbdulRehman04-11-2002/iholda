export const referencesKeys = {
  all: () => ['references'] as const,
  communityVerification: () => [...referencesKeys.all(), 'communityVerification'] as const,
  localCreator: () => [...referencesKeys.all(), 'localCreator'] as const,
};

