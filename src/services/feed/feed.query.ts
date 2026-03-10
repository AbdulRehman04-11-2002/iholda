import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { feedApi } from './feed.api';
import { feedKeys } from './feed.keys';
import type { FeedPage, FeedPostByIdResponse, FeedReviewType } from '../../types/FeedTypes';
import type { CommentsResponse } from '../../types/CommentTypes';

export const useFeedInfiniteQuery = ({ feedType }: { feedType: string }) =>
  useInfiniteQuery<FeedPage>({
    queryKey: feedKeys.list(feedType),
    queryFn: ({ pageParam = 1 }) => feedApi.getFeed({ pageParam, feedType }),
    initialPageParam: 1,
    getNextPageParam: lastPage => (lastPage?.hasNextPage ? lastPage.nextPage : undefined),
  });

export const usePostDetailQuery = (postId: string | undefined) =>
  useQuery<FeedPostByIdResponse>({
    queryKey: feedKeys.detail(postId),
    queryFn: () => feedApi.getPostById(postId as string),
    enabled: !!postId,
    gcTime: 0,
  });

export const useFeedReviewsInfiniteQuery = ({
  type,
  entityId,
  postId,
  enabled = true,
}: {
  type?: FeedReviewType;
  entityId?: string;
  postId?: string;
  enabled?: boolean;
}) =>
  useInfiniteQuery<FeedPage>({
    queryKey: feedKeys.reviews(type, entityId, postId),
    queryFn: ({ pageParam = 1, signal }) =>
      feedApi.getReviewPosts({
        type: type as FeedReviewType,
        entityId: entityId as string,
        postId: postId as string,
        pageParam: Number(pageParam) || 1,
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: lastPage => (lastPage?.hasNextPage ? lastPage.nextPage : undefined),
    enabled: enabled && !!type && !!entityId && !!postId,
  });

export const usePostCommentsQuery = (postId: string | undefined) =>
  useQuery<CommentsResponse>({
    queryKey: postId ? feedKeys.postComments(postId) : feedKeys.all(),
    queryFn: () => feedApi.getPostComments({ postId: postId as string }),
    enabled: !!postId,
  });
