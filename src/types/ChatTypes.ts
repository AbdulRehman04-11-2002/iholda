import type { ApiEnvelope, ApiPagination } from './ApiTypes';
import type { FeedPostBase } from './FeedTypes';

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
  chat: ReelChatMeta;
};

export type ReelChatListData = {
  data: ReelChatThread[];
  pagination: ApiPagination;
};

export type ReelChatListResponse = ApiEnvelope<ReelChatListData>;

export type ReelMessage = {
  _id: string;
  sender?: ReelChatUserSummary;
  receiver?: ReelChatUserSummary;
  post?: FeedPostBase;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
};

export type ReelMessagesData = {
  data: ReelMessage[];
  pagination: ApiPagination;
};

export type ReelMessagesResponse = ApiEnvelope<ReelMessagesData>;

