import { useQuery } from '@tanstack/react-query';
import { referencesApi } from './references.api';
import { referencesKeys } from './references.keys';

export const useCommunityVerificationQuery = () =>
  useQuery({
    queryKey: referencesKeys.communityVerification(),
    queryFn: referencesApi.getCommunityVerification,
  });

export const useLocalCreatorQuery = () =>
  useQuery({
    queryKey: referencesKeys.localCreator(),
    queryFn: referencesApi.getLocalCreator,
  });

