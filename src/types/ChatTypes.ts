import type { ApiEnvelope, ApiPagination } from './ApiTypes';
import type { FeedAudio, FeedMedia, FeedPostUser } from './FeedTypes';

export type ReelChatUserSummary = {
  _id: string;
  userName: string;
  photo?: string | null;
};

export type ReelChatMeta = {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ReelChatThread = {
  _id: string;
  sender: ReelChatUserSummary;
  receiver: ReelChatUserSummary;
  unreadMessages: number;
  chat?: ReelChatMeta;
  lastMessageAt?: string;
};

export type ReelChatListData = {
  data: ReelChatThread[];
  pagination: ApiPagination;
};

export type ReelChatListResponse = ApiEnvelope<ReelChatListData>;

export type ReelMessage = {
  _id: string;
  chat: string;
  messageType?: string;
  post?: ReelMessagePost | null;
  voiceNote?: ReelVoiceNote | null;
  joinToSave?: unknown | null;
  sender: ReelChatUserSummary;
  receiver: ReelChatUserSummary;
  isRead?: boolean;
  createdAt?: string;
  updatedAt?: string;
  id?: string;
  [key: string]: unknown;
};

export type ReelVoiceNote = {
  audioUrl: string;
  duration: number;
  contentType?: string;
  fileSize?: number;
};

export type ReelMessagePost = {
  _id: string;
  // In reel chat responses, `user` is often just an id string (not expanded user object).
  user: string | FeedPostUser;
  text?: string | null;
  subText?: string | null;
  media?: FeedMedia[];
  audio?: FeedAudio | null;
  thumbnail?: FeedMedia | null;
  visibility?: string;
  hexCode?: string | null;
  sharedPost?: unknown;
  sharedBy?: unknown;
  shareCount?: number;
  bookmarkCount?: number;
  commentsCount?: number;
  likeCount?: number;
  downloadedBy?: string[];
  taggedUsers?: unknown[];
  met?: string | null;
  // In post detail responses this can be expanded users; in reel chat it can be empty or ids.
  metUsers?: Array<string | FeedPostUser>;
  rating?: unknown;
  isUploaded?: boolean;
  isDeleted?: boolean;
  viewCount?: number;
  liveStream?: string | null;
  channelName?: string | null;
  streamType?: string | null;
  hashtags?: unknown[];
  mentions?: unknown[];
  giftCount?: number;
  isJoinToSave?: boolean;
  product?: unknown;
  createdAt?: string;
  updatedAt?: string;
  likeDetails?: { totalLikes: number; isLiked: boolean };
  isBookmarked?: boolean;
  isCommented?: boolean;
  commentCount?: number;
  isFollowed?: boolean;
  compositeScore?: number;
};

export type ReelMessagesData = {
  data: ReelMessage[];
  pagination: ApiPagination;
};

export type ReelMessagesResponse = ApiEnvelope<ReelMessagesData>;
