import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Modal from 'react-native-modal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';

import colors from '../../../theme/colors';
import { text } from '../../../theme/text';
import { userSelector } from '../../../store/auth/userSelectors';

import FeedItem from '../components/FeedItem';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal';
import { FeedActionsProvider } from '../context/FeedActionsContext';
import { BookmarkStateProvider } from '../context/BookmarkStateContext';
import { createFeedItemVM, type FeedItemVM } from '../adapters/feedItemAdapter';

import { useFeedReviewsInfiniteQuery, usePostDetailQuery } from '../../../services/feed/feed.query';
import {
  useFeedBookmarkMutation,
  useFeedShareMutation,
  useFeedUnbookmarkMutation,
} from '../../../services/feed/feed.mutation';
import { feedKeys } from '../../../services/feed/feed.keys';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type {
  FeedPage,
  FeedPost,
  FeedPostByIdResponse,
  FeedReviewType,
} from '../../../types/FeedTypes';
import Screen from '../../../components/Screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ShareBookmarkPatch = {
  _id: string;
  shareCount?: number;
  bookmarkCount?: number;
  isBookmarked?: boolean;
};

type ReviewTarget = {
  type: FeedReviewType;
  entityId: string;
};

type InfiniteFeedData = {
  pages: FeedPage[];
  pageParams: unknown[];
};

const resolveEntityId = (value: unknown): string | null => {
  if (typeof value === 'string' && value.trim().length > 0) return value;
  if (value && typeof value === 'object' && '_id' in value) {
    const id = (value as { _id?: unknown })._id;
    if (typeof id === 'string' && id.trim().length > 0) return id;
  }
  return null;
};

const getReviewTarget = (post?: FeedPost): ReviewTarget | null => {
  const productId = resolveEntityId(post?.product);
  if (productId) {
    return { type: 'product', entityId: productId };
  }

  const ratingData =
    post?.rating && typeof post.rating === 'object'
      ? (post.rating as Record<string, unknown>)
      : undefined;
  const restaurantId = resolveEntityId(
    ratingData?.to ?? (post as Record<string, unknown> | undefined)?.restaurant
  );

  if (restaurantId) {
    return { type: 'restaurant', entityId: restaurantId };
  }

  return null;
};

const isInfiniteFeedData = (value: unknown): value is InfiniteFeedData =>
  Boolean(value) &&
  typeof value === 'object' &&
  Array.isArray((value as InfiniteFeedData).pages) &&
  Array.isArray((value as InfiniteFeedData).pageParams);

const updatePostInInfinitePages = (
  oldData: unknown,
  postId: string,
  updater: (post: ShareBookmarkPatch) => ShareBookmarkPatch
) => {
  if (!isInfiniteFeedData(oldData)) return oldData;

  let changed = false;
  const pages = oldData.pages.map(page => {
    const currentPosts = Array.isArray(page.posts) ? page.posts : [];
    let pageChanged = false;
    const nextPosts = currentPosts.map(post => {
      if (post?._id !== postId) return post;
      changed = true;
      pageChanged = true;
      return { ...post, ...updater(post as ShareBookmarkPatch) };
    });

    return pageChanged ? { ...page, posts: nextPosts } : page;
  });

  return changed ? { ...oldData, pages } : oldData;
};

const dedupePosts = (posts: FeedPost[]) => {
  const seen = new Set<string>();

  return posts.filter(post => {
    if (!post?._id || seen.has(post._id)) return false;
    seen.add(post._id);
    return true;
  });
};

const FeedDetailView = ({ route, navigation }: any) => {
  const queryClient = useQueryClient();
  const { user } = useSelector(userSelector);
  const { top } = useSafeAreaInsets();

  const postId: string | undefined = route?.params?.postId;

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedPostData, setSelectedPostData] = useState<FeedPost | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [feedViewportHeight, setFeedViewportHeight] = useState(0);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const [isPostOptionsVisible, setIsPostOptionsVisible] = useState(false);
  const [showDelete, setShowDelete] = useState(true);

  const flatListRef = useRef<FlatList<FeedItemVM>>(null);
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const postQuery = usePostDetailQuery(postId);
  const post = postQuery.data?.data;

  const isMomentPost =
    Boolean(post?.met) && Array.isArray(post?.metUsers) && post.metUsers.length >= 2;

  const reviewTarget = useMemo(() => getReviewTarget(post), [post]);

  const reviewsQuery = useFeedReviewsInfiniteQuery({
    type: reviewTarget?.type,
    entityId: reviewTarget?.entityId,
    postId,
    enabled: Boolean(reviewTarget) && !isMomentPost,
  });

  useEffect(() => {
    if (!post?._id || !isMomentPost) return;
    navigation.replace('MomentDetailView', { postId: post._id });
  }, [isMomentPost, navigation, post?._id]);

  const bookmarkMutation = useFeedBookmarkMutation();
  const unbookmarkMutation = useFeedUnbookmarkMutation();
  const shareMutation = useFeedShareMutation();

  const reviewPosts = useMemo(
    () => dedupePosts(reviewsQuery.data?.pages.flatMap(page => page.posts ?? []) ?? []),
    [reviewsQuery.data]
  );

  const posts = useMemo(() => {
    if (reviewTarget) return reviewPosts;
    return post ? [post] : [];
  }, [post, reviewPosts, reviewTarget]);

  const listItems = useMemo(
    () =>
      posts
        .map(item => createFeedItemVM(item, user?._id))
        .filter((item): item is FeedItemVM => Boolean(item)),
    [posts, user?._id]
  );

  const activePost = selectedPostData ?? posts[currentIndex] ?? post ?? null;
  const activePostId = activePost?._id ?? '';

  const openShare = (id: string) => {
    setSelectedPostId(id);
    setIsShareUserListVisible(true);
  };

  const updatePostCaches = useCallback(
    (targetPostId: string, updater: (post: ShareBookmarkPatch) => ShareBookmarkPatch) => {
      queryClient.setQueryData(
        feedKeys.detail(targetPostId),
        (old: FeedPostByIdResponse | undefined) => {
          if (!old?.data?._id) return old;
          const patch = updater(old.data as unknown as ShareBookmarkPatch);
          return { ...old, data: { ...old.data, ...patch } as FeedPost };
        }
      );

      if (!reviewTarget || !postId) return;

      queryClient.setQueryData(
        feedKeys.reviews(reviewTarget.type, reviewTarget.entityId, postId),
        (old: unknown) => updatePostInInfinitePages(old, targetPostId, updater)
      );
    },
    [postId, queryClient, reviewTarget]
  );

  const sharePost = () => {
    if (shareMutation.isLoading) return;
    if (!selectedPostId) return;
    if (!selectedUsers[0]?._id) return;

    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);

    shareMutation.mutate(
      { postId: selectedPostId, receiver: selectedUsers[0]._id },
      {
        onSuccess() {
          toast.success('Post shared');
          updatePostCaches(selectedPostId, (p: ShareBookmarkPatch) => ({
            ...p,
            shareCount: (p.shareCount ?? 0) + 1,
          }));
          setSelectedPostId(null);
          setSelectedUsers([]);
        },
      }
    );
  };

  const bookmarkPost = (targetPostId: string, isBookmarked: boolean) => {
    if (bookmarkMutation.isLoading || unbookmarkMutation.isLoading) return;

    if (isBookmarked) {
      unbookmarkMutation.mutate(targetPostId, {
        onSuccess() {
          toast.success('Bookmark removed');
          updatePostCaches(targetPostId, (p: ShareBookmarkPatch) => {
            const currentCount = Number(p.bookmarkCount ?? 0);
            return {
              ...p,
              isBookmarked: false,
              bookmarkCount: Math.max(0, currentCount - 1),
            };
          });
        },
        onError() {
          toast.error('Unbookmark Failed', {
            description: 'Could not remove bookmark. Please try again.',
          });
        },
      });
      return;
    }

    bookmarkMutation.mutate(targetPostId, {
      onSuccess() {
        toast.success('Post bookmarked');
        updatePostCaches(targetPostId, (p: ShareBookmarkPatch) => {
          const currentCount = Number(p.bookmarkCount ?? 0);
          return {
            ...p,
            isBookmarked: true,
            bookmarkCount: currentCount + 1,
          };
        });
      },
      onError() {
        toast.error('Bookmark Failed', {
          description: 'Could not bookmark the post. Please try again.',
        });
      },
    });
  };

  const ITEM_HEIGHT = Math.round(feedViewportHeight);
  const hasMeasuredViewport = ITEM_HEIGHT > 0;

  const onFeedViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = Math.round(event.nativeEvent.layout.height);
      if (nextHeight > 0 && nextHeight !== feedViewportHeight) {
        setFeedViewportHeight(nextHeight);
      }
    },
    [feedViewportHeight]
  );

  const updateCurrentIndexFromOffset = useCallback(
    (offsetY: number) => {
      if (!hasMeasuredViewport || listItems.length === 0) return;
      const rawIndex = offsetY / ITEM_HEIGHT;
      if (!Number.isFinite(rawIndex)) return;

      const nextIndex = Math.max(0, Math.min(listItems.length - 1, Math.round(rawIndex)));
      if (nextIndex !== currentIndexRef.current) {
        setCurrentIndex(nextIndex);
        setSelectedPostData(null);
      }
    },
    [ITEM_HEIGHT, hasMeasuredViewport, listItems.length]
  );

  useEffect(() => {
    if (!hasMeasuredViewport || !postId || listItems.length === 0) return;

    const targetIndex = listItems.findIndex(item => item.postId === postId);
    if (targetIndex < 0 || targetIndex === currentIndexRef.current) return;

    const frame = requestAnimationFrame(() => {
      flatListRef.current?.scrollToIndex({ index: targetIndex, animated: false });
      setCurrentIndex(targetIndex);
    });

    return () => cancelAnimationFrame(frame);
  }, [hasMeasuredViewport, listItems, postId]);

  useEffect(() => {
    if (currentIndex < listItems.length) return;
    setCurrentIndex(Math.max(0, listItems.length - 1));
    setSelectedPostData(null);
  }, [currentIndex, listItems.length]);

  const renderItem = useCallback(
    ({ item, index }: { item: FeedItemVM; index: number }) => (
      <Pressable
        style={{
          width: '100%',
          height: Platform.select({
            ios: ITEM_HEIGHT,
            android: ITEM_HEIGHT,
          }),
        }}
      >
        <FeedItem
          vm={item}
          currentIndex={currentIndex}
          index={index}
          showOnlyPost
          useTabHeight={false}
        />
      </Pressable>
    ),
    [ITEM_HEIGHT, currentIndex]
  );

  const handleEndReached = useCallback(() => {
    if (!reviewTarget || !reviewsQuery.hasNextPage || reviewsQuery.isFetchingNextPage) return;
    reviewsQuery.fetchNextPage();
  }, [reviewTarget, reviewsQuery]);

  const isInitialPostLoading = !post && (postQuery.isLoading || postQuery.isFetching);
  const isInitialReviewsLoading =
    Boolean(reviewTarget) && !reviewsQuery.data && (reviewsQuery.isLoading || reviewsQuery.isFetching);

  const loading = isInitialPostLoading || isMomentPost || isInitialReviewsLoading;

  const errorText = !postId
    ? 'Missing postId'
    : postQuery.isError
      ? 'Failed to load post'
      : reviewTarget && reviewsQuery.isError
        ? 'Failed to load related posts'
        : '';

  return (
    <BookmarkStateProvider>
      <FeedActionsProvider
        value={{
          openPostOptions: payload => {
            setSelectedPostId(payload.postId);
            setSelectedPostData((payload.data as FeedPost | null) ?? null);
            setShowDelete(
              Boolean(
                payload.createdBy &&
                  (payload.userId1 === user?._id || payload.userId2 === user?._id)
              )
            );
            setIsPostOptionsVisible(true);
          },
          openShare: id => openShare(id),
        }}
      >
        <>
          <Screen
            background="black"
            topInset="none"
            bottomInset="none"
            statusBarStyle="light-content"
            statusBarBackgroundColor="transparent"
          >
            <View className="flex-1 bg-black">
              {(loading || errorText) && (
                <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
                  {loading ? (
                    <ActivityIndicator color={colors.saffron} size={'large'} />
                  ) : (
                    <Text className={text({ type: 'm14', class: 'text-white text-center' })}>
                      {errorText}
                    </Text>
                  )}
                </View>
              )}

              <TouchableOpacity
                className="absolute left-3 z-[9999999]"
                onPress={() => navigation.goBack()}
                style={{ top: top + 8 }}
              >
                <Ionicons name="arrow-back" size={30} color="white" />
              </TouchableOpacity>

              <View className="flex-1" onLayout={onFeedViewportLayout}>
                {!hasMeasuredViewport ? (
                  <View className="flex-1 bg-black" />
                ) : !loading && !errorText && !listItems.length ? (
                  <View className="flex-1 items-center justify-center px-8">
                    <Text className={text({ type: 'm14', class: 'text-white text-center' })}>
                      No posts found for this {reviewTarget?.type ?? 'post'}.
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    ref={flatListRef}
                    data={listItems}
                    keyExtractor={item => item.postId}
                    renderItem={renderItem}
                    className="bg-black"
                    showsVerticalScrollIndicator={false}
                    windowSize={Platform.select({ ios: 8, android: 4 })}
                    initialNumToRender={Platform.select({ ios: 3, android: 2 })}
                    maxToRenderPerBatch={Platform.select({ ios: 4, android: 2 })}
                    getItemLayout={(_, index) => ({
                      length: ITEM_HEIGHT,
                      offset: ITEM_HEIGHT * index,
                      index,
                    })}
                    viewabilityConfig={{
                      minimumViewTime: 100,
                      waitForInteraction: true,
                      itemVisiblePercentThreshold: 50,
                    }}
                    onMomentumScrollEnd={({ nativeEvent }) => {
                      updateCurrentIndexFromOffset(nativeEvent.contentOffset.y);
                    }}
                    pagingEnabled
                    decelerationRate="fast"
                    snapToAlignment="start"
                    snapToInterval={ITEM_HEIGHT}
                    disableIntervalMomentum
                    onEndReached={handleEndReached}
                    onEndReachedThreshold={0.5}
                    onScrollToIndexFailed={({ index }) => {
                      flatListRef.current?.scrollToOffset({
                        offset: Math.max(0, ITEM_HEIGHT * index),
                        animated: false,
                      });
                    }}
                  />
                )}
              </View>

              {reviewsQuery.isFetchingNextPage && !loading ? (
                <View style={styles.fetchMoreLoader} pointerEvents="none">
                  <ActivityIndicator color={colors.saffron} size="small" />
                </View>
              ) : null}
            </View>
          </Screen>

          <PostOptionsBottom
            showDelete={showDelete}
            post={activePost}
            postId={activePostId}
            isVisible={isPostOptionsVisible}
            onClose={() => {
              setIsPostOptionsVisible(false);
              setSelectedPostId(null);
              setSelectedPostData(null);
            }}
            bookmarkPost={bookmarkPost}
            openShareModal={() => {
              if (activePostId) openShare(activePostId);
            }}
          />

          <SelectUserBottomModal
            selectedUsers={selectedUsers}
            setSelectedUsers={setSelectedUsers}
            isVisible={isShareUserListVisible}
            setIsVisible={setIsShareUserListVisible}
            setSharePostModal={setSharePostModalVisible}
            SharePostModal={() => (
              <Modal
                isVisible={sharePostModalVisible}
                backdropOpacity={0.1}
                onSwipeComplete={() => setSharePostModalVisible(false)}
                swipeDirection={['down']}
                onBackdropPress={() => setSharePostModalVisible(false)}
                style={styles.modal}
              >
                <View style={styles.modalContent}>
                  <TouchableOpacity className="bg-black w-[70%] rounded-lg" onPress={sharePost}>
                    <Text style={[styles.containerHeadline, { color: 'white' }]}>Share</Text>
                  </TouchableOpacity>
                </View>
              </Modal>
            )}
          />
        </>
      </FeedActionsProvider>
    </BookmarkStateProvider>
  );
};

export default FeedDetailView;

const styles = StyleSheet.create({
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
  },
  fetchMoreLoader: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
});
