import { useMutation, useQueryClient } from '@tanstack/react-query';
import { businessApi } from './business.api';
import { businessKeys } from './business.keys';

export const useLinkBusinessMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: businessApi.linkBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: businessKeys.linkedBusinesses() });
    },
  });
};

export const useUnlinkBusinessMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: businessApi.unlinkBusiness,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: businessKeys.linkedBusinesses() });
    },
  });
};
