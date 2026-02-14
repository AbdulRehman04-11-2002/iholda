import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import {
  communityApi,
  metProfileApi,
  profileApi,
  profileContentApi,
  treeApi,
  verificationApi,
} from './profile.api';
import { profileKeys } from './profile.keys';
import type { UserProfileResponseType } from '../../types/AuthTypes';
import type { WishlistResponse } from '../../types/ProductTypes';
import type { MetsForUsersResponse } from '../../types/MetTypes';

export const useUserProfileQuery = (userId: string | undefined) =>
  useQuery<UserProfileResponseType>({
    queryKey: userId ? profileKeys.user(userId) : profileKeys.all(),
    queryFn: () => profileApi.getUserProfile(userId),
    enabled: !!userId,
  });

export const useUserFollowersQuery = (userId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: userId ? profileKeys.followers(userId) : profileKeys.all(),
    queryFn: () => profileApi.getFollowers(userId),
    enabled: !!userId && enabled,
  });

export const useUserMetsQuery = (userId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: userId ? profileKeys.mets(userId) : profileKeys.all(),
    queryFn: () => metProfileApi.getMets(userId),
    enabled: !!userId && enabled,
  });

export const useUserSuggestionsQuery = (enabled = true) =>
  useQuery({
    queryKey: profileKeys.suggestions(),
    queryFn: profileApi.getSuggestions,
    enabled,
  });

export const useMetAndFriendRankQuery = (userId: string | undefined) =>
  useQuery({
    queryKey: userId ? profileKeys.metAndFriendRank(userId) : profileKeys.all(),
    queryFn: () => metProfileApi.getMetAndFriendRank(userId as string),
    enabled: !!userId,
  });

export const useMetsForUsersQuery = (userId: string | undefined, userId2: string | undefined, enabled = true) =>
  useQuery<MetsForUsersResponse>({
    queryKey: userId && userId2 ? profileKeys.metsForUsers(userId, userId2) : profileKeys.all(),
    queryFn: () => metProfileApi.getMetsForUsers(userId as string, userId2 as string),
    enabled: !!userId && !!userId2 && enabled,
  });

export const useMetUserListQuery = (userId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: userId ? profileKeys.metUserList(userId) : profileKeys.all(),
    queryFn: () => metProfileApi.getMetUserList(userId as string),
    enabled: !!userId && enabled,
  });

export const useUserActivityStatusQuery = (userId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: userId ? profileKeys.userActivityStatus(userId) : profileKeys.all(),
    queryFn: () => communityApi.getUserActivityStatus(userId as string),
    enabled: !!userId && enabled,
  });

export const useAlreadyMetLast7DaysQuery = (userId: string | undefined, otherUserId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: userId && otherUserId ? profileKeys.alreadyMetLast7Days(userId, otherUserId) : profileKeys.all(),
    queryFn: () => metProfileApi.checkAlreadyMetLast7Days(userId as string, otherUserId as string),
    enabled: !!userId && !!otherUserId && enabled,
  });

export const useTreesQuery = (enabled = true) =>
  useQuery({
    queryKey: profileKeys.trees(),
    queryFn: treeApi.getTrees,
    enabled,
  });

export const useFriendsTreeQuery = (friendId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: friendId ? profileKeys.friendsTree(friendId) : profileKeys.all(),
    queryFn: () => treeApi.getFriendsTreeData(friendId as string),
    enabled: !!friendId && enabled,
  });

export const useTreeByIdQuery = (treeId: string | undefined, enabled = true) =>
  useQuery({
    queryKey: treeId ? profileKeys.treeById(treeId) : profileKeys.all(),
    queryFn: () => treeApi.getTreeById(treeId as string),
    enabled: !!treeId && enabled,
  });

export const useVerificationStatusQuery = (userId: string | undefined) =>
  useQuery({
    queryKey: userId ? profileKeys.verificationStatus(userId) : profileKeys.all(),
    queryFn: () => verificationApi.getVerificationStatus(userId as string),
    enabled: !!userId,
  });

export const useUserPostsInfiniteQuery = (userId: string | undefined, enabled = true) =>
  useInfiniteQuery({
    queryKey: userId ? profileKeys.userPosts(userId) : profileKeys.all(),
    queryFn: ({ pageParam = 1 }) =>
      profileContentApi.getUserPosts({ userId: userId as string, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, _pages: any, lastPageParam: number) =>
      lastPage?.data?.pagination?.hasNextPage ? lastPageParam + 1 : undefined,
    enabled: !!userId && enabled,
  });

export const useUserMomentsInfiniteQuery = (userId: string | undefined, enabled = true) =>
  useInfiniteQuery({
    queryKey: userId ? profileKeys.userMoments(userId) : profileKeys.all(),
    queryFn: ({ pageParam = 1 }) =>
      profileContentApi.getUserMoments({ userId: userId as string, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, _pages: any, lastPageParam: number) =>
      lastPage?.data?.pagination?.hasNextPage ? lastPageParam + 1 : undefined,
    enabled: !!userId && enabled,
  });

export const useUserMomentsGroupedInfiniteQuery = (userId: string | undefined, enabled = true) =>
  useInfiniteQuery({
    queryKey: userId ? [...profileKeys.userMoments(userId), 'grouped'] : profileKeys.all(),
    queryFn: ({ pageParam = 1 }) =>
      profileContentApi.getUserMomentsGrouped({
        userId: userId as string,
        page: pageParam as number,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, _pages: any, lastPageParam: number) =>
      lastPage?.data?.pagination?.hasNextPage ? lastPageParam + 1 : undefined,
    enabled: !!userId && enabled,
  });

export const useWishlistInfiniteQuery = (userId: string | undefined, enabled = true) =>
  useInfiniteQuery<WishlistResponse>({
    queryKey: profileKeys.wishlist(userId),
    queryFn: ({ pageParam = 1 }) =>
      profileContentApi.getWishlist({ userId, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _pages, lastPageParam: number) =>
      (lastPage as WishlistResponse).data.pagination.hasNextPage ? lastPageParam + 1 : undefined,
    enabled,
  });

export const useBookmarksInfiniteQuery = (userId?: string, enabled = true) =>
  useInfiniteQuery({
    queryKey: profileKeys.bookmarks(userId),
    queryFn: ({ pageParam = 1 }) =>
      profileContentApi.getBookmarks({ userId, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any, _pages: any, lastPageParam: number) =>
      lastPage?.data?.pagination?.hasNextPage ? lastPageParam + 1 : undefined,
    enabled,
  });
