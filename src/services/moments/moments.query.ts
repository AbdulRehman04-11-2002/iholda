import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { businessApi } from '../business/business.api';
import { momentsApi } from './moments.api';
import { momentsKeys } from './moments.keys';
import type { FollowingListResponse } from '../../types/SocialTypes';

export const useQuizQuery = (quizId: string | undefined) =>
  useQuery({
    queryKey: quizId ? momentsKeys.quiz(quizId) : momentsKeys.all(),
    queryFn: () => momentsApi.getQuiz(quizId as string),
    enabled: !!quizId,
  });

export const useFollowingInfiniteQuery = ({
  search = '',
  enabled = true,
}: {
  search?: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery<FollowingListResponse>({
    queryKey: momentsKeys.following(search),
    queryFn: ({ pageParam = 1 }) =>
      momentsApi.getFollowingList({ page: pageParam as number, limit: 10, search }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: FollowingListResponse) =>
      lastPage.data.pagination.hasNextPage ? lastPage.data.pagination.nextPage ?? undefined : undefined,
    enabled,
  });

export const useLinkedBusinessesQuery = (enabled = true) =>
  useQuery({
    queryKey: momentsKeys.linkedBusinesses(),
    queryFn: businessApi.getLinkedBusinesses,
    enabled,
  });
