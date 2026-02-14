import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';

import { feedKeys } from '../../../services/feed/feed.keys';
import { useFeedInfiniteQuery } from '../../../services/feed/feed.query';
import {
  useFeedBookmarkMutation,
  useFeedUnbookmarkMutation,
  useFeedShareMutation,
} from '../../../services/feed/feed.mutation';
import { restaurantReviewSelector } from '../../../store/restaurant/restaurantSlice';
import { userSelector } from '../../../store/auth/userSelectors';
import { setRecordButtonFalse } from '../../../store/uiSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { createFeedItemVM, type FeedItemVM } from '../adapters/feedItemAdapter';
import type { OpenPostOptionsPayload } from '../context/FeedActionsContext';
import type { RootState } from '../../../store/store';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type { FeedPost } from '../../../types/FeedTypes';
import { useBookmarkContext } from '../context/BookmarkStateContext';

export const useFeedScreenController = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const bookmarkContext = useBookmarkContext();

  const { selectedPost } = useSelector(restaurantReviewSelector);
  const { newPost } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector(userSelector);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedViewportHeight, setFeedViewportHeight] = useState(0);

  const flatListRef = useRef<FlatList<any> | null>(null);
  const hasInitiallyLoaded = useRef(false);
  const wasRefetching = useRef(false);

  const { data, refetch, isLoading, isRefetching, fetchNextPage, hasNextPage } =
    useFeedInfiniteQuery({
      feedType: searchQuery,
    });

  const feedRawItems = useMemo(() => {
    return (data?.pages?.flatMap(page => page.posts) ?? []) as FeedPost[];
  }, [data]);

  const listItems = useMemo(() => {
    const source =
      selectedPost && Object.keys(selectedPost).length > 0 ? [selectedPost] : feedRawItems;
    return source.map(item => createFeedItemVM(item, user?._id)).filter(Boolean) as FeedItemVM[];
  }, [feedRawItems, selectedPost, user?._id]);

  const resetToFirstPost = useCallback((animated = true) => {
    setCurrentIndex(0);
    requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({ animated, offset: 0 });
    });
  }, []);

  const invalidateCurrentFeedList = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: feedKeys.list(searchQuery),
      exact: true,
      refetchType: 'active',
    });
  }, [queryClient, searchQuery]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await invalidateCurrentFeedList();
    } catch (error) {
      console.error('Refresh error:', error);
      toast.error('Failed to refresh feed', { description: 'Please try again later' });
    } finally {
      setRefreshing(false);
    }
  }, [invalidateCurrentFeedList]);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isLoading) fetchNextPage();
  }, [fetchNextPage, hasNextPage, isLoading]);

  useEffect(() => {
    if (!newPost?.length) return;
    queryClient.setQueryData(feedKeys.list(searchQuery), (oldData: any) => {
      if (!oldData) return;
      const next = { ...oldData };
      if (!next.pages?.length) return next;
      next.pages[0].posts = [...newPost, ...next.pages[0].posts];
      return next;
    });
  }, [newPost, queryClient, searchQuery]);

  const getNewData = useCallback(async () => {
    if (isLoading || refreshing) return;
    setRefreshing(true);
    try {
      await invalidateCurrentFeedList();
    } catch {
      toast.error('Failed to refresh feed', { description: 'Please try again later' });
    } finally {
      setRefreshing(false);
    }
  }, [invalidateCurrentFeedList, isLoading, refreshing]);

  useEffect(() => {
    if (isRefetching) {
      wasRefetching.current = true;
      return;
    }

    if (!wasRefetching.current) return;
    wasRefetching.current = false;
    resetToFirstPost();
  }, [isRefetching, resetToFirstPost]);

  useEffect(() => {
    if (isFocused && !hasInitiallyLoaded.current) {
      dispatch(setRecordButtonFalse());
      getNewData();
      hasInitiallyLoaded.current = true;
    }
  }, [dispatch, getNewData, isFocused]);

  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const [postId, setPostId] = useState('');
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);

  const sharePostMutation = useFeedShareMutation();
  const openShare = useCallback((id: string) => {
    setPostId(id);
    setIsShareUserListVisible(true);
  }, []);
  const sharePost = useCallback(() => {
    if (sharePostMutation.isLoading) return;
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    sharePostMutation.mutate(
      { postId, receiver: selectedUsers[0]?._id },
      {
        onSuccess() {
          toast.success('Post shared');
          setSelectedUsers([]);
        },
        onError(error) {
          console.error('Share error:', error);
          toast.error('Failed to share post', { description: 'Please try again later' });
        },
      }
    );
  }, [postId, selectedUsers, sharePostMutation]);

  const [isPostOptionsVisible, setIsPostOptionsVisible] = useState(false);
  const [showDelete, setShowDelete] = useState(true);
  const [modalSelectedPost, setModalSelectedPost] = useState<any>(null);

  const openPostOptions = useCallback(
    (payload: OpenPostOptionsPayload) => {
      const targetPostId = payload.postId;
      setPostId(targetPostId);
      setShowDelete(
        Boolean(
          payload.createdBy && (payload.userId1 === user?._id || payload.userId2 === user?._id)
        )
      );
      
      // Always try to get the latest data from cache first
      const updatedPost = feedRawItems.find((item: any) => {
        const itemId = item?.met?.post?._id || item?._id || item?.post?._id;
        return itemId === targetPostId;
      });
      
      // Use cache data if available, otherwise fallback to payload data
      setModalSelectedPost(updatedPost || payload.data);
      setIsPostOptionsVisible(true);
    },
    [user?._id, feedRawItems]
  );

  // Sync modalSelectedPost with cache updates (for real-time updates after bookmark)
  useEffect(() => {
    if (!postId || !isPostOptionsVisible) return;
    
    // Find the updated post data from feedRawItems (which comes from cache)
    const updatedPost = feedRawItems.find((item: any) => {
      const itemId = item?.met?.post?._id || item?._id || item?.post?._id;
      return itemId === postId;
    });
    
    if (updatedPost) {
      setModalSelectedPost(updatedPost);
    }
  }, [feedRawItems, postId, isPostOptionsVisible]);

  const bookmarkPostMutation = useFeedBookmarkMutation();
  const unbookmarkPostMutation = useFeedUnbookmarkMutation();
  
  const handleBookmarkPost = useCallback(
    (id: string, isBookmarked: boolean) => {
      if (bookmarkPostMutation.isLoading || unbookmarkPostMutation.isLoading) return;
      
      if (isBookmarked) {
        // Optimistically update global state
        bookmarkContext.updateBookmark(id, false);
        
        // If already bookmarked, remove bookmark
        unbookmarkPostMutation.mutate(id, {
          onSuccess: () => {
            toast.success('Bookmark removed');
            // Global state already updated optimistically
          },
          onError: () => {
            toast.error('Unbookmark Failed', {
              description: 'Could not remove bookmark. Please try again.',
            });
            // Revert global state on error
            bookmarkContext.updateBookmark(id, true);
          },
        });
      } else {
        // Optimistically update global state
        bookmarkContext.updateBookmark(id, true);
        
        // If not bookmarked, add bookmark
        bookmarkPostMutation.mutate(id, {
          onSuccess: () => {
            toast.success('Post bookmarked');
            // Global state already updated optimistically
          },
          onError: () => {
            toast.error('Bookmark Failed', {
              description: 'Could not bookmark the post. Please try again.',
            });
            // Revert global state on error
            bookmarkContext.updateBookmark(id, false);
          },
        });
      }
    },
    [bookmarkPostMutation, unbookmarkPostMutation, bookmarkContext]
  );

  return {
    user,
    searchQuery,
    setSearchQuery,

    listItems,
    currentIndex,
    setCurrentIndex,
    refreshing,
    isLoading,
    refetch,
    refreshFeed: getNewData,
    onRefresh,
    onEndReached,

    flatListRef,
    feedViewportHeight,
    setFeedViewportHeight,

    openShare,
    isShareUserListVisible,
    setIsShareUserListVisible,
    sharePostModalVisible,
    setSharePostModalVisible,
    selectedUsers,
    setSelectedUsers,
    sharePost,

    openPostOptions,
    isPostOptionsVisible,
    setIsPostOptionsVisible,
    showDelete,
    modalSelectedPost,
    handleBookmarkPost,
    postId,
  };
};
