import { useQuery } from '@tanstack/react-query';
import { businessApi } from './business.api';
import { businessKeys } from './business.keys';

export const useBusinessLinkedBusinessesQuery = (enabled = true) =>
  useQuery({
    queryKey: businessKeys.linkedBusinesses(),
    queryFn: businessApi.getLinkedBusinesses,
    enabled,
  });
