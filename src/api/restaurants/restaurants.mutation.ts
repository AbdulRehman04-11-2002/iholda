import { useMutation, useQueryClient } from '@tanstack/react-query';
import { restaurantsApi } from './restaurants.api';
import { authKeys } from '../auth/auth.keys';

export const useBookmarkRestaurantMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restaurantsApi.bookmarkRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

