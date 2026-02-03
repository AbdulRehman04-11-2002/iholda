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

const getFirstUser = (pair: FeedPostUserPair | FeedPostUserPair['user']): FeedPostUser | null => {
  const maybeUser = typeof pair === 'object' && pair !== null && 'user' in pair ? (pair as any).user : pair;
  if (!maybeUser) return null;
  if (Array.isArray(maybeUser)) return (maybeUser[0] as FeedPostUser) ?? null;
  if (typeof maybeUser === 'string') return null;
  return maybeUser as FeedPostUser;
};

export const isQuizFeedItem = (item: any): boolean => {
  return Boolean(item?.userQuiz || item?.post?.userQuiz || item?.met?.post?.userQuiz);
};

const extractMetId = (item: any): string | undefined => {
  const met = item?.met ?? item?.post?.met;
  if (!met) return undefined;
  if (typeof met === 'string') return met;
  if (typeof met === 'object' && met?._id) return met._id;
  return undefined;
};

const extractUsers = (item: any): FeedItemUser[] => {
  if (!item) return [];

  if (item?.met?._id && Array.isArray(item?.met?.metUsers)) {
    return item.met.metUsers.filter(Boolean).map((u: FeedPostUser) => ({ user: u }));
  }

  if (item?.met && Array.isArray(item?.metUsers)) {
    return item.metUsers
      .map((u: any) => getFirstUser(u))
      .filter(Boolean)
      .map((u: FeedPostUser) => ({ user: u }));
  }

  if (Array.isArray(item?.users)) {
    return item.users
      .map((u: any) => getFirstUser(u))
      .filter(Boolean)
      .map((u: FeedPostUser) => ({ user: u }));
  }

  if (item?.user && typeof item.user === 'object') {
    return [{ user: item.user as FeedPostUser }];
  }

  return [];
};

const extractPostAndId = (item: any): { post: FeedPostBase | null; id: string | null } => {
  const metPost = item?.met?.post;
  if (metPost?._id) return { post: metPost as FeedPostBase, id: metPost._id as string };

  const detailPost = item?.post;
  if (detailPost?._id && item?._id && item._id === extractMetId(item)) {
    return { post: detailPost as FeedPostBase, id: detailPost._id as string };
  }
  if (detailPost?._id) return { post: (detailPost?.entityDetails ?? detailPost) as FeedPostBase, id: item?._id ?? detailPost._id };

  if (item?._id) return { post: item as FeedPostBase, id: item._id as string };

  return { post: null, id: null };
};

const extractMedia = (item: any): FeedMedia[] => {
  const metPost = item?.met?.post;
  if (item?.met?._id && metPost?.media) return metPost.media as FeedMedia[];

  if (item?.post?.media) return item.post.media as FeedMedia[];
  if (item?.entityDetails?.media) return item.entityDetails.media as FeedMedia[];
  if (item?.media) return item.media as FeedMedia[];

  return [];
};

export const createFeedItemVM = (item: any, userId?: string): FeedItemVM | null => {
  if (!item || isQuizFeedItem(item)) return null;

  const { post, id } = extractPostAndId(item);
  if (!post || !id) return null;

  const users = extractUsers(item);
  const metId = extractMetId(item);
  const createdByMe = Boolean(userId && item?.met?.createdBy && item.met.createdBy === userId);

  const media = extractMedia(item);
  const isProductPost = Boolean(item?.isJoinToSave || item?.product);

  return {
    id,
    postId: id,
    post,
    data: item,
    users,
    media,
    metId,
    createdByMe,
    metCount: item?.met?.metCount ?? item?.metCount,
    gotoDetailOnPress: users.length > 1,
    ratingData: item?.rating,
    isProductPost,
  };
};

