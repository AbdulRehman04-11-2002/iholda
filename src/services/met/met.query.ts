import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { metApi } from './met.api';
import { metKeys } from './met.keys';

export const useRecentMetsQuery = () =>
  useQuery({
    queryKey: metKeys.recentUsers(),
    queryFn: metApi.getRecentMets,
  });

export const useMetSearchAllInfiniteQuery = ({
  type,
  search = '',
  limit = 10,
  productCategory,
  enabled = true,
}: {
  type: string;
  search?: string;
  limit?: number;
  productCategory?: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery({
    queryKey: metKeys.searchAll(type, search, productCategory),
    queryFn: async ({ pageParam = 1, signal }) => {
      const payload = await metApi.searchAll({
        type,
        page: pageParam as number,
        limit,
        search: search ? search.toLowerCase() : undefined,
        productCategory,
        signal,
      });

      const data = payload?.data ?? payload ?? {};

      const responseData: any = typeof data === 'object' && data ? { ...(data as any) } : {};
      responseData.users = Array.isArray(responseData.users) ? responseData.users : [];
      responseData.restaurants = Array.isArray(responseData.restaurants) ? responseData.restaurants : [];
      responseData.posts = Array.isArray(responseData.posts) ? responseData.posts : [];
      responseData.shopping = Array.isArray(responseData.shopping) ? responseData.shopping : [];
      responseData.metUsers = Array.isArray(responseData.metUsers) ? responseData.metUsers : [];
      responseData.live = Array.isArray(responseData.live) ? responseData.live : [];

      const isLastPage =
        responseData.users.length === 0 &&
        responseData.restaurants.length === 0 &&
        responseData.posts.length === 0 &&
        responseData.shopping.length === 0 &&
        responseData.metUsers.length === 0 &&
        responseData.live.length === 0;

      return {
        data: responseData,
        nextPage: isLastPage ? undefined : (pageParam as number) + 1,
        pageNumber: pageParam,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage?.nextPage ?? undefined,
    enabled,
  });

export const useRecommendedShoppingQuery = () =>
  useQuery({
    queryKey: metKeys.recommendedShopping(),
    queryFn: async () => {
      const payload = await metApi.searchAll({ type: 'shopping', page: 1, limit: 100 });
      return payload?.data?.shopping || [];
    },
  });
