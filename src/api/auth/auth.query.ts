import { useQuery } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { authKeys } from './auth.keys';

export const useCurrentUserProfileQuery = ({
  enabled = true,
  refetchOnMount = false,
}: {
  enabled?: boolean;
  refetchOnMount?: boolean;
} = {}) =>
  useQuery({
    queryKey: authKeys.currentUserProfile(),
    queryFn: authApi.getCurrentUserProfile,
    refetchOnMount,
    enabled,
  });

export const useWaitingNumberQuery = (accessToken: string | undefined) =>
  useQuery({
    queryKey: authKeys.waitingNumber(accessToken),
    queryFn: () => authApi.getWaitingNumber(accessToken as string),
    enabled: !!accessToken,
  });
