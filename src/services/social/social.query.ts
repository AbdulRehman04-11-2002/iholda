import { useQuery } from '@tanstack/react-query';
import { socialApi } from './social.api';
import { socialKeys } from './social.keys';
import type { FollowingListResponse } from '../../types/SocialTypes';

export const useUserFollowingQuery = ({ enabled = false }: { enabled?: boolean } = {}) =>
  useQuery<FollowingListResponse>({
    queryKey: socialKeys.following(),
    queryFn: socialApi.getUserFollowing,
    enabled,
  });
