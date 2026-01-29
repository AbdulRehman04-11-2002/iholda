import { useQuery } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { authKeys } from './auth.keys';

export const useCurrentUserProfileQuery = () =>
  useQuery({
    queryKey: authKeys.currentUserProfile(),
    queryFn: authApi.getCurrentUserProfile,
    refetchOnMount: false,
  });

