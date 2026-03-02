import type { ApiEnvelope, ApiPagination } from './ApiTypes';
import type { Category } from './CategoryTypes';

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
  __v?: number;
  createdAt?: string;
  updatedAt?: string;
  isWishlisted?: boolean;
  isBookmarked?: boolean;
};

export type LogisticsDeliveryEstimate = {
  provider: string;
  logo: string;
  deliveryTime: string;
  cost: number;
  currency: string;
  _id: string;
};

export type LogisticsDetails = {
  _id: string;
  shop: string;
  itemSize: string;
  itemWeight: string;
  deliveryCostEstimates: LogisticsDeliveryEstimate[];
  whoPaysForDelivery?: string;
  freeDeliveryLabel?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
};

export type Product = {
  _id: string;
  name: string;
  category: string;
  description?: string;
  brand?: string;
  measurementType?: string;
  measurementUnit?: string[];
  measurementTypeUnit?: string;
  isHighlighted?: boolean;
  logistics?: string;
  shop?: string;
  variants: ProductVariant[];
  logisticsDetails?: LogisticsDetails;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  categoryDetails?: Category;
};

export type SellerProductsData = {
  products: Product[];
  pagination: ApiPagination;
};

export type SellerProductsResponse = ApiEnvelope<SellerProductsData>;

export type JoinToSaveProductsData = {
  products: Product[];
  pagination: ApiPagination;
};

export type JoinToSaveProductsResponse = ApiEnvelope<JoinToSaveProductsData>;

export type WishlistEntry = {
  _id: string;
  user: string;
  product: ProductVariant | string;
  createdAt: string;
  updatedAt: string;
  __v?: number;
};

export type WishlistData = {
  wishlists: WishlistEntry[];
  pagination: ApiPagination;
};

export type WishlistResponse = ApiEnvelope<WishlistData>;

export type WishCreateResponse = ApiEnvelope<WishlistEntry>;
