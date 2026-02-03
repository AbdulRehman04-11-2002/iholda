import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';

import { feedKeys } from '../../../services/feed/feed.keys';
import { useFeedInfiniteQuery } from '../../../services/feed/feed.query';
import { useFeedBookmarkMutation, useFeedShareMutation } from '../../../services/feed/feed.mutation';
import { restaurantReviewSelector, setSelectedPost } from '../../../store/restaurant/restaurantSlice';
import { userSelector } from '../../../store/auth/userSelectors';
import { setRecordButtonFalse } from '../../../store/uiSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { createFeedItemVM, type FeedItemVM } from '../adapters/feedItemAdapter';
import type { OpenPostOptionsPayload } from '../context/FeedActionsContext';
import type { RootState } from '../../../store/store';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type { FeedPost } from '../../../types/FeedTypes';

export const useFeedScreenController = () => {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { navigate }: any = useNavigation();
  const isFocused = useIsFocused();

  const { selectedPost, selectedRestaurant } = useSelector(restaurantReviewSelector);
  const { newPost } = useSelector((state: RootState) => state.ui);
  const { user } = useSelector(userSelector);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedViewportHeight, setFeedViewportHeight] = useState(0);

  const flatListRef = useRef<FlatList<any> | null>(null);
  const hasInitiallyLoaded = useRef(false);

  const { data, refetch, isLoading, fetchNextPage, hasNextPage } = useFeedInfiniteQuery({
    feedType: searchQuery,
  });

  const feedRawItems = useMemo(() => {
    return (data?.pages?.flatMap(page => page.posts) ?? []) as FeedPost[];
  }, [data]);

  const listItems = useMemo(() => {
    const source = selectedPost && Object.keys(selectedPost).length > 0 ? [selectedPost] : feedRawItems;
    return source
      .map(item => createFeedItemVM(item, user?._id))
      .filter(Boolean) as FeedItemVM[];
  }, [feedRawItems, selectedPost, user?._id]);

  const toTop = useCallback(() => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 });
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      queryClient.resetQueries({ queryKey: feedKeys.list(searchQuery) });
      await refetch();
      toTop();
      setCurrentIndex(0);
    } catch (error) {
      console.error('Refresh error:', error);
      toast.error('Failed to refresh feed', { description: 'Please try again later' });
    } finally {
      setRefreshing(false);
    }
  }, [queryClient, refetch, searchQuery, toTop]);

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

  useEffect(() => {
    const backAction = () => {
      if (selectedPost && Object.keys(selectedPost).length > 0) {
        dispatch(setSelectedPost({ video: null, rating: null }));
        navigate('RestaurentDetail', { item: selectedRestaurant, index: 2 });
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [dispatch, navigate, selectedPost, selectedRestaurant]);

  const getNewData = useCallback(async () => {
    if (isLoading || refreshing) return;
    setRefreshing(true);
    try {
      await refetch();
      toTop();
      setCurrentIndex(0);
    } catch {
      toast.error('Failed to refresh feed', { description: 'Please try again later' });
    } finally {
      setRefreshing(false);
    }
  }, [isLoading, refreshing, refetch, toTop]);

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
      setModalSelectedPost(payload.data);
      setPostId(payload.postId);
      setShowDelete(Boolean(payload.createdBy && (payload.userId1 === user?._id || payload.userId2 === user?._id)));
      setIsPostOptionsVisible(true);
    },
    [user?._id]
  );

  const bookmarkPostMutation = useFeedBookmarkMutation();
  const handleBookmarkPost = useCallback(
    (id: string) => {
      if (bookmarkPostMutation.isLoading) return;
      bookmarkPostMutation.mutate(id, {
        onError: () => {
          toast.error('Bookmark Failed', { description: 'Could not bookmark the post. Please try again.' });
        },
      });
    },
    [bookmarkPostMutation]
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
