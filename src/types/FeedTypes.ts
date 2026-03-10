import type { GeoPoint } from './AuthTypes';

export type FeedMedia = {
  mediaType: string;
  mediaId: string;
};

export type FeedAudio = FeedMedia;

export type FeedPostUser = {
  _id: string;
  userName: string;
  firstName?: string | null;
  lastName?: string | null;
  photo?: string | null;
  location?: GeoPoint;
  isDeleted?: boolean;
  deactivated?: boolean;
  metCount?: number;
  metPeopleCount?: number;
  createdAt?: string;
};

export type FeedPostUserPair = {
  user?: FeedPostUser | string;
};

export type FeedLikeDetails = {
  totalLikes: number;
  isLiked: boolean;
};

export type FeedRating = {
  rating?: number;
  totalLikes?: number;
  star?: number;
  to?: unknown;
  [key: string]: unknown;
};

export type FeedReviewType = 'product' | 'restaurant';

export type FeedBookmarkDetails = {
  isBookmarked?: boolean;
  entity?: string;
  entityType?: string;
};

export type FeedEntityDetails = {
  media?: FeedMedia[];
  thumbnail?: FeedMedia | null;
  user?: FeedPostUser;
  bookmarkCount?: number;
  [key: string]: unknown;
};

export interface FeedMet {
  _id?: string;
  createdBy?: string;
  metCount?: number;
  metUsers?: FeedPostUser[];
  post?: FeedPostBase;
  isDeleted?: boolean;
  updatedAt?: string;
  createdAt?: string;
  metTitle?: string;
}

export interface FeedUserQuiz {
  rawQuizData?: Record<string, unknown>;
  recording?: FeedMedia;
  users?: FeedPostUser[];
}

export interface FeedPostBase {
  _id: string;
  user?: FeedPostUser;
  text?: string | null;
  subText?: string | null;
  media?: FeedMedia[];
  audio?: FeedAudio | null;
  thumbnail?: FeedMedia | null;
  visibility?: string;
  hexCode?: string | null;
  shareCount?: number;
  bookMarkedUsers?: string[];
  bookmarkCount?: number;
  comments?: Record<string, unknown>[];
  commentedUsers?: string[];
  commentsCount?: number;
  likeCount?: number;
  downloadedBy?: string[];
  taggedUsers?: string[];
  met?: FeedMet | string | null;
  metUsers?: FeedPostUser[];
  reportedUsers?: string[];
  isUploaded?: boolean;
  isDeleted?: boolean;
  viewCount?: number;
  liveStream?: string | null;
  channelName?: string | null;
  streamType?: string | null;
  hashtags?: (string | Record<string, unknown>)[];
  mentions?: (string | Record<string, unknown>)[];
  giftCount?: number;
  isJoinToSave?: boolean;
  product?: Record<string, unknown> | null;
  createdAt?: string;
  updatedAt?: string;
  likeDetails?: FeedLikeDetails;
  bookmarks?: Record<string, unknown>[];
  followDetails?: Record<string, unknown>[];
  isBookmarked?: boolean;
  isCommented?: boolean;
  commentCount?: number;
  isFollowed?: boolean;
  compositeScore?: number;
  entityDetails?: FeedEntityDetails;
  bookmarkDetails?: FeedBookmarkDetails;
  userQuiz?: FeedUserQuiz;
  users?: FeedPostUserPair[];
  rating?: FeedRating;
  sharedPost?: FeedPostBase | null;
  sharedBy?: FeedPostUser | null;
}

export interface FeedPost extends FeedPostBase {
  user: FeedPostUser;
  met?: FeedMet | string | null;
  metUsers?: FeedPostUser[];
}

export type FeedPagination = {
  totalItems: number;
  perPage: number;
  currentPage: number;
  totalPages: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
};

export interface FeedPage {
  posts: FeedPost[];
  nextPage: number | null;
  hasNextPage: boolean;
  pagination: FeedPagination;
}

export type FeedResponse = {
  code: number;
  status: boolean;
  msg: string;
  data: {
    posts: FeedPost[];
    pagination: FeedPagination;
  };
};

export type FeedPostByIdResponse = {
  statusCode: number;
  message: string;
  data: FeedPost;
};
