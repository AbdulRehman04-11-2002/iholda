import { Post } from '../../../modules/profile/types';

type MediaObject = {
  mediaType: string;
  mediaId: string;
};

export interface Restaurant {
  _id: string;
  merchant: any;
  likes: string[];
  name: string;
  description: string;
  coverImage: MediaObject | string;
  photos: (MediaObject | string)[];
  opening: {
    days: string[];
    from: string;
    to: string;
  };
  address: string;
  location: {
    type: string;
    coordinates: [number, number]; // Tuple type for coordinates
  };
  menu: string[];
  qrCode: string;
  averageRating: number;
  eligibleDiscount?: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
  phone?: string;
  pendingLinkedUsers?: Array<string | { _id: string }>;
  linkedUsers?: Array<string | { _id: string }>;
}

type User = {
  _id: string;
  userName: string;
  firstName: string;
  lastName: string | null;
  photo: {
    mediaType: string;
    mediaId: string;
  };
  followers: string[];
  following: string[];
};

export type Review = {
  _id: string;
  star: number;
  description: string;
  by: User;
  to: string;
  post: Post;
  categories: string[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  id: string;
};
