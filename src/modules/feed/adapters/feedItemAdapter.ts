import type { FeedMedia, FeedPostBase, FeedPostUser, FeedPostUserPair } from '../../../types/FeedTypes';

export type FeedItemUser = { user: FeedPostUser };

export type FeedItemVM = {
  id: string;
  postId: string;
  post: FeedPostBase;
  data: unknown;
  users: FeedItemUser[];
  media: FeedMedia[];
  metId?: string;
  createdByMe: boolean;
  metCount?: number;
  gotoDetailOnPress: boolean;
  ratingData?: unknown;
  isProductPost: boolean;
};

const getFirstUser = (pair: unknown): FeedPostUser | null => {
  if (!pair) return null;

  if (typeof pair === 'string') return null;

  if (Array.isArray(pair)) {
    const first = pair[0];
    return (typeof first === 'object' && first !== null ? (first as FeedPostUser) : null) ?? null;
  }

  if (typeof pair === 'object') {
    const maybePair = pair as Partial<FeedPostUserPair> & { user?: unknown };
    if ('user' in maybePair) return getFirstUser(maybePair.user);
    return pair as FeedPostUser;
  }

  return null;
};

export const isQuizFeedItem = (item: unknown): boolean => {
  const i = item as any;
  return Boolean(i?.userQuiz || i?.post?.userQuiz || i?.met?.post?.userQuiz);
};

const extractMetId = (item: unknown): string | undefined => {
  const i = item as any;
  const met = i?.met ?? i?.post?.met;
  if (!met) return undefined;
  if (typeof met === 'string') return met;
  if (typeof met === 'object' && met?._id) return met._id;
  return undefined;
};

const extractUsers = (item: unknown): FeedItemUser[] => {
  const i = item as any;
  if (!item) return [];

  if (i?.met?._id && Array.isArray(i?.met?.metUsers)) {
    return i.met.metUsers.filter(Boolean).map((u: FeedPostUser) => ({ user: u }));
  }

  if (i?.met && Array.isArray(i?.metUsers)) {
    return i.metUsers
      .map((u: unknown) => getFirstUser(u))
      .filter(Boolean)
      .map((u: FeedPostUser) => ({ user: u }));
  }

  if (Array.isArray(i?.users)) {
    return i.users
      .map((u: unknown) => getFirstUser(u))
      .filter(Boolean)
      .map((u: FeedPostUser) => ({ user: u }));
  }

  if (i?.user && typeof i.user === 'object') {
    return [{ user: i.user as FeedPostUser }];
  }

  return [];
};

const extractPostAndId = (item: unknown): { post: FeedPostBase | null; id: string | null } => {
  const i = item as any;
  const metPost = i?.met?.post;
  if (metPost?._id) return { post: metPost as FeedPostBase, id: metPost._id as string };

  const detailPost = i?.post;
  if (detailPost?._id && i?._id && i._id === extractMetId(item)) {
    return { post: detailPost as FeedPostBase, id: detailPost._id as string };
  }
  if (detailPost?._id)
    return {
      post: (detailPost?.entityDetails ?? detailPost) as FeedPostBase,
      id: i?._id ?? detailPost._id,
    };

  if (i?._id) return { post: i as FeedPostBase, id: i._id as string };

  return { post: null, id: null };
};

const extractMedia = (item: unknown): FeedMedia[] => {
  const i = item as any;
  const metPost = i?.met?.post;
  if (i?.met?._id && metPost?.media) return metPost.media as FeedMedia[];

  if (i?.post?.media) return i.post.media as FeedMedia[];
  if (i?.entityDetails?.media) return i.entityDetails.media as FeedMedia[];
  if (i?.media) return i.media as FeedMedia[];

  return [];
};

export const createFeedItemVM = (item: unknown, userId?: string): FeedItemVM | null => {
  if (!item || isQuizFeedItem(item)) return null;

  const { post, id } = extractPostAndId(item);
  if (!post || !id) return null;

  const users = extractUsers(item);
  const metId = extractMetId(item);
  const i = item as any;
  const createdBy =
    i?.met?.createdBy ??
    i?.createdBy ??
    i?.user?._id ??
    i?.post?.createdBy ??
    i?.post?.user?._id;
  const createdByMe = Boolean(userId && createdBy && createdBy === userId);

  const media = extractMedia(item);
  const isProductPost = Boolean(i?.isJoinToSave || i?.product);

  return {
    id,
    postId: id,
    post,
    data: item,
    users,
    media,
    metId,
    createdByMe,
    metCount: i?.met?.metCount ?? i?.metCount,
    gotoDetailOnPress: users.length > 1,
    ratingData: i?.rating,
    isProductPost,
  };
};
