import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productsApi } from './products.api';
import { productsKeys } from './products.keys';
import type { WishlistResponse } from '../../types/ProductTypes';

export const useProductsInfiniteQuery = ({
  search = '',
  enabled = true,
}: {
  search?: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: productsKeys.list(search),
    queryFn: async ({ pageParam = 1 }) => {
      const response: any = await productsApi.getProducts({
        page: pageParam as number,
        limit: 10,
        search: search || undefined,
      });
      return {
        data: response.data.products,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? (pageParam as number) + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled,
  });

export const useJoinToSaveProductsInfiniteQuery = ({
  search = '',
  limit = 20,
  enabled = true,
}: {
  search?: string;
  limit?: number;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: productsKeys.joinToSaveProducts(search),
    queryFn: async ({ pageParam = 1, signal }) => {
      const pageNumber = Number(pageParam) || 1;
      const response = await productsApi.getJoinToSaveProducts({
        page: pageNumber,
        limit,
        search: search ? search.toLowerCase() : undefined,
        signal,
      });

      return {
        data: response.data?.products || [],
        pagination: response.data?.pagination,
        nextPage: response.data?.pagination?.hasNextPage ? pageNumber + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: lastPage => lastPage.nextPage,
    enabled,
  });

export const useProductsWishlistInfiniteQuery = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useInfiniteQuery<{
    data: WishlistResponse['data']['wishlists'];
    pagination: WishlistResponse['data']['pagination'];
    nextPage?: number;
  }>({
    queryKey: productsKeys.wishlist(),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await productsApi.getWishlist({ page: pageParam as number, limit: 10 });
      return {
        data: response.data.wishlists,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? (pageParam as number) + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
    enabled,
  });

export const useProductDetailQuery = ({
  productId,
  enabled = true,
  gcTime = 0,
}: {
  productId: string | undefined;
  enabled?: boolean;
  gcTime?: number;
}) =>
  useQuery({
    queryKey: productsKeys.detail(productId),
    queryFn: () => productsApi.getProductDetail(productId as string),
    enabled: enabled && !!productId,
    gcTime,
  });

export const useJoinToSaveGroupsForVariantQuery = ({
  variantId,
  enabled = true,
}: {
  variantId: string | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: productsKeys.joinToSaveVariant(variantId),
    queryFn: () => productsApi.getJoin2SaveForVariant(variantId as string),
    enabled: enabled && !!variantId,
  });

export const useJoinToSaveDetailsQuery = ({
  joinToSaveId,
  enabled = true,
}: {
  joinToSaveId: string | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: productsKeys.joinToSaveDetails(joinToSaveId),
    queryFn: async () => {
      const result: any = await productsApi.getJoin2SaveDetails(joinToSaveId as string);
      return {
        status: result?.status,
        message: result?.msg ?? result?.message,
        data: {
          joinToSave: result?.data?.joinToSave || [],
          pagination: result?.data?.pagination,
        },
      };
    },
    enabled: enabled && !!joinToSaveId,
  });

// Product Reviews Query
export const useProductReviewsInfiniteQuery = ({
  productId,
  enabled = true,
}: {
  productId: string | undefined;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: productsKeys.reviews(productId),
    queryFn: async ({ pageParam = 1 }) => {
      const response = await productsApi.getProductReviews({
        productId: productId as string,
        page: pageParam as number,
        limit: 10,
      });
      return {
        reviews: response.data?.reviews || [],
        pagination: response.data?.pagination,
        nextPage: response.data?.pagination?.hasNextPage ? (pageParam as number) + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: lastPage => lastPage.nextPage,
    enabled: enabled && !!productId,
  });

// Single Product Reviews Query (non-infinite)
export const useProductReviewsQuery = ({
  productId,
  page = 1,
  limit = 10,
  enabled = true,
}: {
  productId: string | undefined;
  page?: number;
  limit?: number;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: [...productsKeys.reviews(productId), page, limit],
    queryFn: () =>
      productsApi.getProductReviews({
        productId: productId as string,
        page,
        limit,
      }),
    enabled: enabled && !!productId,
  });
