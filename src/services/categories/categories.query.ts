import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from './categories.api';
import { categoriesKeys } from './categories.keys';
import type { CategoryListResponse } from '../../types/CategoryTypes';

export const useCategoriesQuery = ({
  page = 1,
  limit = 20,
  staleTime,
}: {
  page?: number;
  limit?: number;
  staleTime?: number;
} = {}) =>
  useQuery<CategoryListResponse>({
    queryKey: categoriesKeys.list(page, limit),
    queryFn: async () => {
      const payload = await categoriesApi.getCategories({ page, limit });
      return payload;
    },
    ...(typeof staleTime === 'number' ? { staleTime } : {}),
  });
