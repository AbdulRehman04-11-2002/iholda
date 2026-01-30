import { useQuery } from '@tanstack/react-query';
import { usageApi } from './usage.api';
import { usageKeys } from './usage.keys';

export const useMinsUsageIncrementInfluenceQuery = ({
  userId,
  enabled = false,
}: {
  userId: string | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: usageKeys.minsUsageIncrementInfluence(userId),
    queryFn: () => usageApi.minsUsageIncrementInfluence(userId as string),
    enabled: enabled && !!userId,
  });

