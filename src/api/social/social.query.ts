import { useQuery } from '@tanstack/react-query';
import { socialApi } from './social.api';
import { socialKeys } from './social.keys';

export const useUserFollowingQuery = ({ enabled = false }: { enabled?: boolean } = {}) =>
  useQuery({
    queryKey: socialKeys.following(),
    queryFn: socialApi.getUserFollowing,
    enabled,
  });

