import { useQuery } from '@tanstack/react-query';
import { wiseApi } from './wise.api';
import { wiseKeys } from './wise.keys';

const WISE_STALE_TIME_MS = 30 * 1000;

export const useWiseRecipientStatusQuery = (enabled = true) =>
  useQuery({
    queryKey: wiseKeys.recipientStatus(),
    queryFn: ({ signal }) => wiseApi.getRecipientStatus({ signal }),
    enabled,
    staleTime: WISE_STALE_TIME_MS,
  });
