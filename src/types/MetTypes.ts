import type { ApiEnvelope, ApiPagination } from './ApiTypes';
import type { GeoPoint, UserPublicProfile } from './AuthTypes';
import type { FeedMedia, FeedPost } from './FeedTypes';
import type { Category } from './CategoryTypes';

export type MetSearchUser = UserPublicProfile & {
  location?: GeoPoint;
  metCount?: number;
  metPeopleCount?: number;
  createdAt?: string;
  isFollowed?: boolean;
};

export type ProductVariant = {
  _id: string;
  product: string;
  color?: string | null;
  image?: string[];
  size?: string | number | null;
  price?: number;
  stock?: number;
  discount?: string | null;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ShoppingItem = {
  _id: string;
  name: string;
  category: string;
  categoryDetails?: Category;
  variants?: ProductVariant[];
  averageRating?: number | null;
};

export type RestaurantSearch = {
  _id: string;
  merchant: string;
  name: string;
  description?: string;
  coverImage?: string;
  photos?: string[];
  opening?: {
    days: string[];
    from: string;
    to: string;
  };
  phone?: string;
  address?: string;
  location?: GeoPoint;
  menu?: unknown[];
  qrCode?: string;
  averageRating?: number;
  ratingCount?: number;
  isLiked?: boolean;
  compositeScore?: number;
};

export type MetSearchData = {
  users?: MetSearchUser[];
  restaurants?: RestaurantSearch[];
  posts?: FeedPost[];
  shopping?: ShoppingItem[];
  metUsers?: unknown[];
  live?: unknown[];
  livestreams?: unknown[];
};

export type MetSearchResponse = ApiEnvelope<MetSearchData>;

export type MetForUsersUser = {
  _id: string;
  userName: string;
  firstName?: string | null;
  lastName?: string | null;
  photo?: string | null;
  metCount?: number;
  metPeopleCount?: number;
};

export type MetForUsersPost = {
  _id: string;
  media: FeedMedia[];
  thumbnail?: FeedMedia | null;
  comments?: unknown[];
  met: string;
  metUsers: string[];
  isUploaded?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
};

export type MetForUsersItem = {
  _id: string; // met id
  users: MetForUsersUser[];
  post: MetForUsersPost;
  metCount?: number;
  location?: {
    country?: string;
    address?: string;
    coordinates?: [number, number];
    type?: string;
  };
  createdAt?: string;
  createdBy?: string;
};

export type MetsForUsersData = {
  data: MetForUsersItem[];
  pagination: ApiPagination;
};

export type MetsForUsersResponse = ApiEnvelope<MetsForUsersData>;
