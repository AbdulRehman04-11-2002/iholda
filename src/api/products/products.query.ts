import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { productsApi } from './products.api';
import { productsKeys } from './products.keys';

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

export const useProductsWishlistInfiniteQuery = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useInfiniteQuery({
    queryKey: productsKeys.wishlist(),
    queryFn: async ({ pageParam = 1 }) => {
      const response: any = await productsApi.getWishlist({ page: pageParam as number, limit: 10 });
      return {
        data: response?.data?.wishlists ?? response?.data ?? [],
        pagination: response?.data?.pagination,
        nextPage: response?.data?.pagination?.hasNextPage ? (pageParam as number) + 1 : undefined,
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
