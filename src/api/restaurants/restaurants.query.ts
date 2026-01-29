import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { restaurantsApi } from './restaurants.api';
import { restaurantsKeys } from './restaurants.keys';
import { api } from '../client/api';

export const useRestaurantMenuQuery = (sellerId: string) =>
  useQuery({
    queryKey: restaurantsKeys.menu(sellerId),
    queryFn: () => restaurantsApi.getRestaurantMenu(sellerId),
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

