import type { CommentResponse, CommentsPage, CommentReqBody } from '../../../types/CommentTypes';
import type { ApiPagination } from '../../../types/ApiTypes';

export type Comment = CommentResponse;
export type Pagination = ApiPagination;
export type CommentsData = CommentsPage;
export type CommentsResponseData = CommentsPage;

export type { CommentReqBody };
