import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Modal from 'react-native-modal';
import Video, { ResizeMode } from 'react-native-video';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';

import colors from '../../../theme/colors';
import { width } from '../../../utils/helpers';
import { text } from '../../../theme/text';
import { userSelector } from '../../../store/auth/userSelectors';

import FeedItem from '../components/FeedItem';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal';
import { FeedActionsProvider } from '../context/FeedActionsContext';
import { BookmarkStateProvider } from '../context/BookmarkStateContext';
import { createFeedItemVM } from '../adapters/feedItemAdapter';

import { usePostDetailQuery } from '../../../services/feed/feed.query';
import {
  useFeedShareMutation,
  useFeedToggleBookmarkMutation,
} from '../../../services/feed/feed.mutation';
import { feedKeys } from '../../../services/feed/feed.keys';
import { useMetsForUsersQuery } from '../../../services/profile/profile.query';
import { profileKeys } from '../../../services/profile/profile.keys';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type { FeedPost, FeedPostByIdResponse } from '../../../types/FeedTypes';
import type { MetForUsersItem, MetsForUsersResponse } from '../../../types/MetTypes';
import Screen from '../../../components/Screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const IMG_SIZE = 65;
const SPACING = 16 * 2;

const toUserId = (value: unknown): string | undefined => {
  if (!value) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && '_id' in (value as any)) {
    const id = (value as any)._id;
    return typeof id === 'string' ? id : undefined;
  }
  return undefined;
};

const getMomentCreatedAtTimestamp = (item: MetForUsersItem | FeedPost): number => {
  const createdAt = (item as MetForUsersItem)?.post?.createdAt ?? (item as FeedPost)?.createdAt;
  if (!createdAt) return 0;
  const timestamp = new Date(createdAt).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

type ShareBookmarkPatch = {
  _id: string;
  shareCount?: number;
  bookmarkCount?: number;
  isBookmarked?: boolean;
};

const MomentDetailView = ({ route, navigation }: any) => {
  const queryClient = useQueryClient();
  const { user } = useSelector(userSelector);
  const { top } = useSafeAreaInsets();

  const postId: string | undefined = route?.params?.postId;

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(postId ?? null);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const [isPostOptionsVisible, setIsPostOptionsVisible] = useState(false);
  const [showDelete, setShowDelete] = useState(true);

  const thumbRef = useRef<FlatList<any> | null>(null);

  const postQuery = usePostDetailQuery(postId);
  const post = postQuery.data?.data;

  const isMetPost =
    Boolean(post?.met) && Array.isArray(post?.metUsers) && post.metUsers.length >= 2;
  const metUserId1 = isMetPost ? toUserId(post?.metUsers?.[0]) : undefined;
  const metUserId2 = isMetPost ? toUserId(post?.metUsers?.[1]) : undefined;

  const metsQuery = useMetsForUsersQuery(metUserId1, metUserId2, isMetPost);
  const metItems: MetForUsersItem[] = useMemo(() => {
    if (!isMetPost) return [];
    return metsQuery.data?.data?.data ?? [];
  }, [isMetPost, metsQuery.data]);

  const showCarousel = isMetPost && metItems.length > 0;
  const showOnlyPost = !showCarousel;

  const items: Array<MetForUsersItem | FeedPost> = useMemo(() => {
    if (showCarousel) {
      return [...metItems].sort(
        (a, b) => getMomentCreatedAtTimestamp(b) - getMomentCreatedAtTimestamp(a)
      );
    }
    if (post) return [post];
    return [];
  }, [showCarousel, metItems, post]);

  useEffect(() => {
    if (!showCarousel || !postId) return;
    const idx = metItems.findIndex(m => m?.post?._id === postId);
    if (idx >= 0) setActiveIndex(idx);
  }, [showCarousel, postId, metItems]);

  const toggleBookmarkMutation = useFeedToggleBookmarkMutation();
  const shareMutation = useFeedShareMutation();

  const openShare = (id: string) => {
    setSelectedPostId(id);
    setIsShareUserListVisible(true);
  };

  const updatePostCaches = (
    targetPostId: string,
    updater: (post: ShareBookmarkPatch) => ShareBookmarkPatch
  ) => {
    queryClient.setQueryData(
      feedKeys.detail(targetPostId),
      (old: FeedPostByIdResponse | undefined) => {
        if (!old?.data?._id) return old;
        const patch = updater(old.data as unknown as ShareBookmarkPatch);
        return { ...old, data: { ...old.data, ...patch } as FeedPost };
      }
    );

    if (metUserId1 && metUserId2) {
      queryClient.setQueryData(
        profileKeys.metsForUsers(metUserId1, metUserId2),
        (old: MetsForUsersResponse | undefined) => {
          if (!old) return old;
          const list = old.data?.data;
          if (!Array.isArray(list)) return old;
          const nextList = list.map((m: MetForUsersItem) => {
            if (m?.post?._id !== targetPostId) return m;
            const patch = updater(m.post as unknown as ShareBookmarkPatch);
            return { ...m, post: { ...m.post, ...patch } };
          });
          return { ...old, data: { ...old.data, data: nextList } };
        }
      );
    }
  };

  const sharePost = () => {
    if (shareMutation.isPending) return;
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
          setSelectedUsers([]);
        },
      }
    );
  };

  const bookmarkPost = (targetPostId: string, isBookmarked: boolean) => {
    if (toggleBookmarkMutation.isPending) return;

    if (isBookmarked) {
      toggleBookmarkMutation.mutate(targetPostId, {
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
    } else {
      toggleBookmarkMutation.mutate(targetPostId, {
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
    }
  };

  const scollToIndex = (index: number) => {
    setActiveIndex(index);

    if (index * (IMG_SIZE + SPACING) - IMG_SIZE / 2 > width / 2) {
      thumbRef.current?.scrollToOffset({
        offset: index * (IMG_SIZE + SPACING) - width / 2 + IMG_SIZE / 2,
        animated: true,
      });
    } else {
      thumbRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  };

  const getTimeDifference = (dateString?: string) => {
    if (!dateString) return '';
    const currentDate = new Date();
    const providedDate = new Date(dateString);
    const timeDifferenceInSeconds = Math.floor(
      (currentDate.valueOf() - providedDate.valueOf()) / 1000
    );

    if (timeDifferenceInSeconds <= 86400) return 'Today';
    if (timeDifferenceInSeconds <= 86400 * 2) return 'Yesterday';

    if (timeDifferenceInSeconds < 60) return `${timeDifferenceInSeconds}s`;
    if (timeDifferenceInSeconds < 3600) return `${Math.floor(timeDifferenceInSeconds / 60)}m`;
    if (timeDifferenceInSeconds < 86400) return `${Math.floor(timeDifferenceInSeconds / 3600)}H`;
    if (timeDifferenceInSeconds < 2592000)
      return `${Math.floor(timeDifferenceInSeconds / 86400)} days ago`;
    if (timeDifferenceInSeconds < 31536000)
      return `${Math.floor(timeDifferenceInSeconds / 2592000)} month ago`;
    return `${Math.floor(timeDifferenceInSeconds / 31536000)} year ago`;
  };

  const renderItem = (item: any, index: number) => {
    const vm = createFeedItemVM(item, user?._id);
    if (!vm) return null;

    return (
      <View
        style={{
          width,
          paddingHorizontal: showOnlyPost ? 0 : 10,
          display: index === activeIndex ? 'flex' : 'none',
        }}
      >
        <View
          className={`flex-1 ${
            showOnlyPost ? '' : 'border-white rounded-3xl mt-4 border-2 overflow-hidden'
          }`}
        >
          <FeedItem
            vm={vm}
            currentIndex={activeIndex}
            index={index}
            showOnlyPost={showOnlyPost}
            useTabHeight={false}
          />
        </View>
      </View>
    );
  };

  const loading =
    postQuery.isLoading ||
    postQuery.isFetching ||
    (isMetPost && (metsQuery.isLoading || metsQuery.isFetching));

  const errorText = !postId
    ? 'Missing postId'
    : postQuery.isError
    ? 'Failed to load post'
    : isMetPost && metsQuery.isError
    ? 'Failed to load moments'
    : '';

  const currentItem: any = items[activeIndex];
  const currentPost: any = showCarousel ? currentItem?.post : currentItem;
  const currentPostId: string | undefined = currentPost?._id;

  return (
    <Screen
      background="black"
      topInset="none"
      bottomInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <BookmarkStateProvider>
        <FeedActionsProvider
          value={{
            openPostOptions: payload => {
              setSelectedPostId(payload.postId);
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
            <View className="absolute top-0 left-0 w-full h-full bg-black" style={{ paddingTop: top }}>
              {loading || errorText ? (
                <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
                  {loading ? (
                    <ActivityIndicator color={colors.saffron} size={'large'} />
                  ) : (
                    <Text className={text({ type: 'm14', class: 'text-white text-center' })}>
                      {errorText}
                    </Text>
                  )}
                </View>
              ) : null}

              {showOnlyPost ? (
                <TouchableOpacity
                  className="absolute left-3 z-[9999999]"
                  onPress={() => navigation.goBack()}
                  style={{ top: 8 }}
                >
                  <Ionicons name="arrow-back" size={30} color="white" />
                </TouchableOpacity>
              ) : null}

              <View className="flex-1 flex-row">{items.map(renderItem)}</View>

              {showCarousel ? (
                <View className="flex-row mt-3">
                  <FlatList
                    ref={thumbRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={items}
                    keyExtractor={(e: any, i) => (e?._id ? String(e._id) : String(i))}
                    renderItem={({ item, index }) => {
                      const metCount = index + 1;
                      const media0 = item?.post?.media?.[0];
                      const createdAt = item?.post?.createdAt ?? item?.createdAt;

                      return (
                        <TouchableOpacity
                          onPress={() => scollToIndex(index)}
                          className="items-center"
                        >
                          <View
                            className="w-[65] h-[80] bg-black border-2 rounded-xl ml-4 overflow-hidden justify-center items-center"
                            style={{
                              borderColor: activeIndex === index ? '#87ff28' : 'white',
                            }}
                          >
                            {media0?.mediaType?.includes('video') ? (
                              <Video
                                paused={true}
                                resizeMode={ResizeMode.COVER}
                                style={{ width: '100%', height: '100%' }}
                                source={{ uri: media0?.mediaId }}
                              />
                            ) : (
                              <Image
                                resizeMode="cover"
                                className="w-full h-full absolute"
                                source={{ uri: media0?.mediaId }}
                              />
                            )}

                            <View
                              style={{
                                ...StyleSheet.absoluteFillObject,
                                backgroundColor: 'rgba(0,0,0,0.3)',
                              }}
                            />

                            <View className="absolute w-full h-full justify-center items-center">
                              <Text
                                className={text({ type: 'r32', class: 'text-white ml-[-5px]' })}
                              >
                                {metCount}
                              </Text>
                            </View>
                          </View>
                          <Text className={text({ type: 'r12', class: 'text-white pl-4 mt-1' })}>
                            {getTimeDifference(createdAt)}
                          </Text>
                        </TouchableOpacity>
                      );
                    }}
                  />
                </View>
              ) : null}
            </View>

            <PostOptionsBottom
              showDelete={showDelete}
              post={currentPost}
              postId={currentPostId || ''}
              isVisible={isPostOptionsVisible}
              onClose={() => setIsPostOptionsVisible(false)}
              bookmarkPost={bookmarkPost}
              openShareModal={() => {
                if (currentPostId) openShare(currentPostId);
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
    </Screen>
  );
};

export default MomentDetailView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    alignItems: 'flex-start',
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
