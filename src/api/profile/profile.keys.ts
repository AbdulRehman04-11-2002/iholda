export const profileKeys = {
  all: () => ['profile'] as const,

  user: (userId: string) => [...profileKeys.all(), 'user', userId] as const,
  followers: (userId: string) => [...profileKeys.all(), 'followers', userId] as const,
  mets: (userId: string) => [...profileKeys.all(), 'mets', userId] as const,
  suggestions: () => [...profileKeys.all(), 'suggestions'] as const,

  metAndFriendRank: (userId: string) => [...profileKeys.all(), 'metAndFriendRank', userId] as const,
  metsForUsers: (userId: string, userId2: string) =>
    [...profileKeys.all(), 'metsForUsers', userId, userId2] as const,
  metUserList: (userId: string) => [...profileKeys.all(), 'metUserList', userId] as const,

  userActivityStatus: (userId: string) => [...profileKeys.all(), 'activityStatus', userId] as const,
  alreadyMetLast7Days: (userId: string, otherUserId: string) =>
    [...profileKeys.all(), 'alreadyMetLast7Days', userId, otherUserId] as const,

  trees: () => [...profileKeys.all(), 'trees'] as const,
  friendsTree: (friendId: string) => [...profileKeys.all(), 'friendsTree', friendId] as const,
  treeById: (treeId: string) => [...profileKeys.all(), 'treeById', treeId] as const,

  walletBalance: () => [...profileKeys.all(), 'walletBalance'] as const,
  walletTransactions: () => [...profileKeys.all(), 'walletTransactions'] as const,

  verificationStatus: (userId: string) => [...profileKeys.all(), 'verificationStatus', userId] as const,

  userPosts: (userId: string) => [...profileKeys.all(), 'userPosts', userId] as const,
  userMoments: (userId: string) => [...profileKeys.all(), 'userMoments', userId] as const,
  wishlist: (userId: string | undefined) => [...profileKeys.all(), 'wishlist', userId ?? 'me'] as const,
  bookmarks: () => [...profileKeys.all(), 'bookmarks'] as const,
};

