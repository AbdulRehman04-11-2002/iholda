import { useMutation } from '@tanstack/react-query';
import { ratingApi } from './rating.api';

export const useCreateRatingMutation = () =>
  useMutation({
    mutationFn: ratingApi.createRating,
  });

