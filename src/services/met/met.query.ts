import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { metApi } from './met.api';
import { metKeys } from './met.keys';
import type { MetSearchResponse, MetSearchData } from '../../types/MetTypes';

export const useRecentMetsQuery = () =>
  useQuery({
    queryKey: metKeys.recentUsers(),
    queryFn: metApi.getRecentMets,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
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
  useInfiniteQuery<{
    data: MetSearchData;
    nextPage?: number;
    pageNumber: number;
  }>({
    queryKey: metKeys.searchAll(type, search, productCategory),
    queryFn: async ({ pageParam = 1, signal }) => {
      const pageNumber = Number(pageParam) || 1;
      const payload: MetSearchResponse = await metApi.searchAll({
        type,
        page: pageNumber,
        limit,
        search: search ? search.toLowerCase() : undefined,
        productCategory,
        signal,
      });

      const responseData = payload?.data ?? {};
      const users = Array.isArray(responseData.users) ? responseData.users : [];
      const restaurants = Array.isArray(responseData.restaurants) ? responseData.restaurants : [];
      const posts = Array.isArray(responseData.posts) ? responseData.posts : [];
      const shopping = Array.isArray(responseData.shopping) ? responseData.shopping : [];
      const metUsers = Array.isArray(responseData.metUsers) ? responseData.metUsers : [];
      const live = Array.isArray(responseData.live) ? responseData.live : [];
      const livestreams = Array.isArray(responseData.livestreams)
        ? responseData.livestreams
        : live;

      const isLastPage =
        users.length === 0 &&
        restaurants.length === 0 &&
        posts.length === 0 &&
        shopping.length === 0 &&
        metUsers.length === 0 &&
        livestreams.length === 0;

      return {
        data: {
          ...responseData,
          users,
          restaurants,
          posts,
          shopping,
          metUsers,
          live,
          livestreams,
        },
        nextPage: isLastPage ? undefined : pageNumber + 1,
        pageNumber,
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
