export const feedKeys = {
  all: () => ['feeds'] as const,
  list: (feedType: string) => [...feedKeys.all(), 'list', feedType] as const,
  postComments: (postId: string) => [...feedKeys.all(), 'postComments', postId] as const,
};
