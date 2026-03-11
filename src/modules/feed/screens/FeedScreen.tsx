import { useCallback, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  LayoutChangeEvent,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  View,
  StyleSheet,
} from 'react-native';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FeedHeader from '../components/FeedHeader';
import FeedItem from '../components/FeedItem';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal.tsx';
import { FeedActionsProvider } from '../context/FeedActionsContext';
import { BookmarkStateProvider } from '../context/BookmarkStateContext';
import { useFeedScreenController } from '../hooks/useFeedScreenController';
import type { FeedItemVM } from '../adapters/feedItemAdapter';
import Screen from '../../../components/Screen';

const FeedScreenContent = () => {
  const { top } = useSafeAreaInsets();
  const {
    searchQuery,
    setSearchQuery,
    listItems,
    currentIndex,
    setCurrentIndex,
    refreshing,
    isLoading,
    refetch,
    refreshFeed,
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
  } = useFeedScreenController();

  const actions = useMemo(
    () => ({
      openPostOptions,
      openShare,
    }),
    [openPostOptions, openShare]
  );

  const ITEM_HEIGHT = Math.round(feedViewportHeight);
  const hasMeasuredViewport = ITEM_HEIGHT > 0;
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const onFeedViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = Math.round(event.nativeEvent.layout.height);
      if (nextHeight > 0 && nextHeight !== feedViewportHeight) {
        setFeedViewportHeight(nextHeight);
      }
    },
    [feedViewportHeight, setFeedViewportHeight]
  );

  const updateCurrentIndexFromOffset = useCallback(
    (offsetY: number) => {
      if (!hasMeasuredViewport || listItems.length === 0) return;
      const rawIndex = offsetY / ITEM_HEIGHT;
      if (!Number.isFinite(rawIndex)) return;

      const nextIndex = Math.max(0, Math.min(listItems.length - 1, Math.round(rawIndex)));
      if (nextIndex !== currentIndexRef.current) {
        setCurrentIndex(nextIndex);
      }
    },
    [hasMeasuredViewport, ITEM_HEIGHT, listItems.length, setCurrentIndex]
  );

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
          index={index}
          currentIndex={currentIndex}
          showOnlyPost
          openMomentDetailOnVideoTap
        />
      </Pressable>
    ),
    [ITEM_HEIGHT, currentIndex]
  );

  return (
    <FeedActionsProvider value={actions}>
      <Screen
        background="black"
        topInset="none"
        statusBarStyle="light-content"
        statusBarBackgroundColor="transparent"
      >
        <FeedHeader
          refetch={refetch}
          setSearchQuery={setSearchQuery}
          searchQuery={searchQuery}
          topInset={top}
        />
        {(isLoading || refreshing) && Platform.OS === 'ios' && (
          <View className="absolute self-center z-40 justify-end items-center h-[100px] w-full">
            <ActivityIndicator color={colors.saffron} size={'large'} />
          </View>
        )}

        <View style={{ flex: 1, backgroundColor: 'black' }}>
          <View
            style={{ flex: 1 }}
            onLayout={onFeedViewportLayout}
          >
            {!hasMeasuredViewport ? (
              <View style={{ flex: 1, backgroundColor: 'black' }} />
            ) : !refreshing && !isLoading && !listItems.length ? (
              <View
                style={{
                  flex: 1,
                  backgroundColor: 'white',
                  justifyContent: 'center',
                  alignItems: 'center',
                  opacity: 0.9,
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    color: 'black',
                    width: '70%',
                    textAlign: 'center',
                  }}
                >
                  Follow some users or make post to get started.
                </Text>
              </View>
            ) : (
              <FlatList
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[colors.saffron]}
                    tintColor={'transparent'}
                  />
                }
                ref={flatListRef}
                data={listItems}
                keyExtractor={(item, index) => item.postId || `${index}`}
                className="bg-black"
                renderItem={renderItem}
                showsVerticalScrollIndicator={false}
                windowSize={Platform.select({ ios: 8, android: 2 })}
                initialNumToRender={Platform.select({ ios: 4, android: 2 })}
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
                onEndReached={onEndReached}
                onEndReachedThreshold={0.5}
              />
            )}
          </View>

          <PostOptionsBottom
            showDelete={showDelete}
            callback={refreshFeed}
            post={modalSelectedPost}
            postId={postId}
            isVisible={isPostOptionsVisible}
            onClose={() => setIsPostOptionsVisible(false)}
            bookmarkPost={handleBookmarkPost}
            openShareModal={() => openShare(postId)}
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
                  <Pressable className="bg-black w-[70%] rounded-lg" onPress={sharePost}>
                    <Text style={[styles.containerHeadline, { color: 'white' }]}>Share</Text>
                  </Pressable>
                </View>
              </Modal>
            )}
          />
        </View>
      </Screen>
    </FeedActionsProvider>
  );
};

const FeedScreen = () => {
  return (
    <BookmarkStateProvider>
      <FeedScreenContent />
    </BookmarkStateProvider>
  );
};

export default FeedScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  containerHeadline: {
    fontSize: 14,
    fontWeight: '400',
    padding: 10,
    textAlign: 'center',
    width: '100%',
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
