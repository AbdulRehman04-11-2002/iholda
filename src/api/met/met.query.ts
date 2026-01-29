import { useQuery } from '@tanstack/react-query';
import { metApi } from './met.api';
import { metKeys } from './met.keys';

export const useRecentMetsQuery = () =>
  useQuery({
    queryKey: metKeys.recentUsers(),
    queryFn: metApi.getRecentMets,
  });

