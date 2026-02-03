import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { restaurantsApi } from './restaurants.api';
import { restaurantsKeys } from './restaurants.keys';
import { api } from '../client/api';

export const useRestaurantDetailQuery = ({
  shopId,
  enabled = true,
}: {
  shopId: string | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: restaurantsKeys.detail(shopId),
    queryFn: () => restaurantsApi.getRestaurantDetail(shopId as string),
    enabled: enabled && !!shopId,
    gcTime: 0,
  });

export const useRestaurantMenuQuery = (sellerId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: sellerId ? restaurantsKeys.menu(sellerId) : restaurantsKeys.all(),
    queryFn: () => restaurantsApi.getRestaurantMenu(sellerId as string),
    enabled: enabled && !!sellerId,
  });

export const useRestaurantsInfiniteQuery = ({
  search,
}: {
  search: string;
}) =>
  useInfiniteQuery({
    queryKey: restaurantsKeys.list(search),
    queryFn: async ({ pageParam = 1 }) => {
      const limit = search ? 7 : 10;
      const response = await api.get('/met/all', {
        params: {
          type: 'restaurant',
          page: pageParam,
          limit,
          ...(search ? { search: search.toLowerCase() } : null),
        },
      });
      const restaurants = response.data?.data?.restaurants ?? [];
      const isLastPage = restaurants.length === 0;
      return {
        restaurants,
        nextPage: isLastPage ? undefined : pageParam + 1,
        pageNumber: pageParam,
      };
    },
    initialPageParam: 1,
    getNextPageParam: lastPage => lastPage.nextPage ?? undefined,
  });

export const useNearbyRestaurantsQuery = ({
  latitude,
  longitude,
  enabled = true,
}: {
  latitude: number | undefined;
  longitude: number | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: restaurantsKeys.nearby(latitude, longitude),
    queryFn: () =>
      restaurantsApi.getNearbyRestaurants({
        latitude: latitude as number,
        longitude: longitude as number,
      }),
    enabled: enabled && !!latitude && !!longitude,
  });
