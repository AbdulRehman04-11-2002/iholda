import { useQuery } from '@tanstack/react-query';
import { ratingApi } from './rating.api';

export const useRestaurantRatingsQuery = ({
  restaurantId,
  category,
  enabled = true,
}: {
  restaurantId: string;
  category: string;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: ['restaurant-ratings', restaurantId, category],
    queryFn: () => ratingApi.getRestaurantRatings({ restaurantId, category }),
    enabled: enabled && !!restaurantId,
  });
