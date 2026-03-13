import { useQuery } from '@tanstack/react-query';
import { authApi } from './auth.api';
import { authKeys } from './auth.keys';
import type { UserProfileResponseType, WaitingNumberResponseType } from '../../types/AuthTypes';

export const useCurrentUserProfileQuery = ({
  enabled = true,
  refetchOnMount = false,
}: {
  enabled?: boolean;
  refetchOnMount?: boolean;
} = {}) =>
  useQuery<UserProfileResponseType>({
    queryKey: authKeys.currentUserProfile(),
    queryFn: authApi.getCurrentUserProfile,
    refetchOnMount,
    enabled,
  });

export const useWaitingNumberQuery = (accessToken: string | undefined) =>
  useQuery<WaitingNumberResponseType>({
    queryKey: authKeys.waitingNumber(accessToken),
    queryFn: () => authApi.getWaitingNumber(accessToken as string),
    enabled: !!accessToken,
  });
