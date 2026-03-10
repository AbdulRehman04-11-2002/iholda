export const feedKeys = {
  all: () => ['feeds'] as const,
  lists: () => [...feedKeys.all(), 'list'] as const,
  list: (feedType: string) => [...feedKeys.all(), 'list', feedType] as const,
  detail: (postId?: string) => [...feedKeys.all(), 'detail', postId] as const,
  reviews: (type?: string, entityId?: string, postId?: string) =>
    [...feedKeys.all(), 'reviews', type, entityId, postId] as const,
  postComments: (postId: string) => [...feedKeys.all(), 'postComments', postId] as const,
};
