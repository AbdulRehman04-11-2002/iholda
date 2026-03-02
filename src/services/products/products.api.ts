import { api } from '../client/api';

// Product Review Types
export interface ProductReviewMedia {
  mediaType: string;
  mediaId: string;
}

export interface ProductReviewThumbnail {
  mediaId: string;
  mediaType: string;
}

export interface CreateProductReviewPayload {
  post: {
    media: ProductReviewMedia[];
    thumbnail?: ProductReviewThumbnail;
    text?: string;
  };
  star: number;
  description?: string;
  categories: string[];
  productVariantId: string;
}

export interface ProductReviewUser {
  _id: string;
  userName: string;
  firstName: string;
  lastName: string | null;
  photo: string;
}

export interface ProductReviewVariant {
  _id: string;
  color: string;
  image: string[];
  size: string;
  price: number;
}

export interface ProductReviewPost {
  _id: string;
  user: string;
  text: string | null;
  subText: string | null;
  media: ProductReviewMedia[];
  audio: string | null;
  thumbnail: ProductReviewThumbnail | null;
  visibility: string;
  hexCode: string | null;
  sharedPost: string | null;
  sharedBy: string | null;
  shareCount: number;
  bookMarkedUsers: string[];
  bookmarkCount: number;
  comments: string[];
  commentedUsers: string[];
  commentsCount: number;
  likeCount: number;
  downloadedBy: string[];
  taggedUsers: string[];
  met: string | null;
  metUsers: string[];
  rating: string;
  reportedUsers: string[];
  isUploaded: boolean;
  isDeleted: boolean;
  viewCount: number;
  liveStream: string | null;
  channelName: string | null;
  streamType: string | null;
  hashtags: string[];
  mentions: string[];
  giftCount: number;
  isJoinToSave: boolean;
  product: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReview {
  _id: string;
  star: number;
  description: string;
  by: ProductReviewUser;
  product: string;
  productVariant: ProductReviewVariant;
  post: ProductReviewPost;
  categories: string[];
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface ProductReviewPagination {
  totalItems: number;
  perPage: number;
  currentPage: number;
  totalPages: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface ProductReviewsListResponse {
  code: number;
  status: boolean;
  msg: string;
  data: {
    reviews: ProductReview[];
    pagination: ProductReviewPagination;
  };
}

export interface ProductReviewResponse {
  code: number;
  status: boolean;
  msg: string;
  data: ProductReview & {
    product: {
      _id: string;
      name: string;
      brand: string;
    };
  };
}

export const productsApi = {
  getProducts: async ({
    page = 1,
    limit = 10,
    search,
  }: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const response = await api.get('/products/', {
      params: {
        page,
        limit,
        ...(search ? { search } : null),
      },
    });
    return response.data;
  },

  getProductDetail: async (productId: string) => {
    const response = await api.get(`/products/${productId}`);
    const payload = response.data;
    const data = payload?.data ?? {};

    return {
      product: data.product ?? null,
      variants: data.variants ?? [],
      wishlist: data.wishlist ?? [],
      join2save: data.join2save,
      message: payload?.msg ?? payload?.message,
    };
  },

  getJoin2SaveForVariant: async (variantId: string) => {
    const response = await api.get('/join-to-save', { params: { productVariant: variantId } });
    const payload = response.data;

    return {
      status: payload?.status ?? payload?.success ?? payload?.statusCode === 200,
      message: payload?.msg ?? payload?.message,
      data: {
        joinToSave: payload?.data?.joinToSave ?? payload?.data?.join2Save ?? [],
        pagination: payload?.data?.pagination,
      },
    };
  },

  getJoinToSaveProducts: async ({
    page = 1,
    limit = 20,
    search,
    signal,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    signal?: AbortSignal;
  }): Promise<JoinToSaveProductsResponse> => {
    const response = await api.get<JoinToSaveProductsResponse>('/join-to-save/products', {
      params: {
        page,
        limit,
        ...(search ? { search } : undefined),
      },
      signal,
    });
    return response.data;
  },

  shareProduct: async ({ productId, receiver }: { productId: string; receiver: string }) => {
    const response = await api.post('/products/share-product', { productId, receiver });
    return response.data;
  },

  addToWishList: async (productId: string): Promise<WishCreateResponse> => {
    const response = await api.post<WishCreateResponse>('/wishlist', { product: productId });
    return response.data;
  },

  removeFromWishList: async (wishlistItemId: string): Promise<WishCreateResponse> => {
    const response = await api.put<WishCreateResponse>(`/wishlist/remove-wish/${wishlistItemId}`);
    return response.data;
  },

  getWishlist: async ({
    page = 1,
    limit = 10,
  }: {
    page?: number;
    limit?: number;
  }): Promise<WishlistResponse> => {
    const response = await api.get<WishlistResponse>('/wishlist', { params: { page, limit } });
    return response.data;
  },

  joinToSaveGroup: async (joinToSaveId: string, shopId: string) => {
    const response = await api.post('/join-to-save/join', { joinToSaveId, shop: shopId });
    return response.data;
  },

  createJoin2Save: async (productId: string, shopId: string) => {
    const response = await api.post('/join-to-save/', { shop: shopId, product: productId });
    return response.data;
  },

  getJoin2SaveDetails: async (joinToSaveId: string) => {
    const response = await api.get(`/join-to-save/get-join-to-save-details/${joinToSaveId}`);
    return response.data;
  },

  leaveJoin2Save: async (joinToSaveId: string) => {
    const response = await api.post(`/join-to-save/leave-joinToSave/${joinToSaveId}`);
    return response.data;
  },

  // Product Review
  createProductReview: async (payload: CreateProductReviewPayload): Promise<ProductReviewResponse> => {
    const response = await api.post<ProductReviewResponse>('/product-review', payload);
    return response.data;
  },

  getProductReviews: async ({
    productId,
    page = 1,
    limit = 10,
  }: {
    productId: string;
    page?: number;
    limit?: number;
  }): Promise<ProductReviewsListResponse> => {
    const response = await api.get<ProductReviewsListResponse>(
      `/product-review/product/${productId}`,
      {
        params: { page, limit },
      }
    );
    return response.data;
  },
};
import type {
  JoinToSaveProductsResponse,
  WishlistResponse,
  WishCreateResponse,
} from '../../types/ProductTypes';
