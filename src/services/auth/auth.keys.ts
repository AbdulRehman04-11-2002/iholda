export const authKeys = {
  currentUserProfile: () => ['currentUserProfile'] as const,
  waitingNumber: (accessToken?: string) => ['waitingNumber', accessToken] as const,
};
