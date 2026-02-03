import type { ApiEnvelope, ApiPagination } from './ApiTypes';
import type { UserPublicProfile } from './AuthTypes';

export type CommentUser = Pick<UserPublicProfile, '_id' | 'userName' | 'firstName' | 'lastName' | 'photo'>;

export type CommentLikeDetails = {
  totalLikes: number;
  isLiked: boolean;
};

export type CommentResponse = {
  _id: string;
  user: CommentUser;
  text: string;
  createdAt: string;
  updatedAt?: string;
  repliesCount: number;
  parent?: string | null;
  likeDetails?: CommentLikeDetails;
  nestedComments?: CommentResponse[];
};

export type CommentsPage = {
  data: CommentResponse[];
  pagination: ApiPagination;
};

export type CommentsResponse = ApiEnvelope<CommentsPage>;

export type CommentReqBody = { post: string; parent?: string; text: string };
