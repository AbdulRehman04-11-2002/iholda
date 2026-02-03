import type { ApiEnvelope } from './ApiTypes';
import type { FeedPost } from './FeedTypes';
import type { CommentReqBody } from './CommentTypes';

export type LikeUnlikePostResponse = ApiEnvelope<FeedPost>;

export type BookmarkEntry = {
  _id: string;
  user: string;
  entity: string;
  entityType: string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
};

export type BookmarkResponse = ApiEnvelope<BookmarkEntry>;

export type AddCommentRequest = CommentReqBody;

export type CreatedComment = {
  _id: string;
  user: string;
  post: string;
  text: string;
  parent: string | null;
  likes: unknown[];
  createdAt: string;
  updatedAt: string;
};

export type AddCommentResponse = ApiEnvelope<{
  comment: CreatedComment;
}>;
