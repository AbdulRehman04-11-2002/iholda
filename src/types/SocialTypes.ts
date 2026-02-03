import type { ApiEnvelope, ApiPagination } from './ApiTypes';

export type SocialUserSummary = {
  _id: string;
  userName: string;
  email?: string | null;
  photo?: string | null;
  followersCount?: number;
  followingCount?: number;
  fullname?: string | null;
};

export type FollowingListData = {
  users: SocialUserSummary[];
  pagination: ApiPagination;
};

export type FollowingListResponse = ApiEnvelope<FollowingListData>;

