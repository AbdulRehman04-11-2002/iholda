import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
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
import { createFeedItemVM } from '../adapters/feedItemAdapter';

import { usePostDetailQuery } from '../../../services/feed/feed.query';
import {
  useFeedBookmarkMutation,
  useFeedShareMutation,
  useFeedUnbookmarkMutation,
} from '../../../services/feed/feed.mutation';
import { feedKeys } from '../../../services/feed/feed.keys';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import type { FeedPost, FeedPostByIdResponse } from '../../../types/FeedTypes';
import Screen from '../../../components/Screen';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ShareBookmarkPatch = {
  _id: string;
  shareCount?: number;
  bookmarkCount?: number;
  isBookmarked?: boolean;
};

const FeedDetailView = ({ route, navigation }: any) => {
  const queryClient = useQueryClient();
  const { user } = useSelector(userSelector);
  const { top } = useSafeAreaInsets();
  const { width: viewportWidth } = useWindowDimensions();

  const postId: string | undefined = route?.params?.postId;

  const [selectedPostId, setSelectedPostId] = useState<string | null>(postId ?? null);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const [isPostOptionsVisible, setIsPostOptionsVisible] = useState(false);
  const [showDelete, setShowDelete] = useState(true);

  const postQuery = usePostDetailQuery(postId);
  const post = postQuery.data?.data;

  const isMomentPost =
    Boolean(post?.met) && Array.isArray(post?.metUsers) && post.metUsers.length >= 2;

  useEffect(() => {
    if (!post?._id || !isMomentPost) return;
    navigation.replace('MomentDetailView', { postId: post._id });
  }, [isMomentPost, navigation, post?._id]);

  const bookmarkMutation = useFeedBookmarkMutation();
  const unbookmarkMutation = useFeedUnbookmarkMutation();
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
  };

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
    } else {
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
    }
  };

  const vm = useMemo(() => {
    if (!post) return null;
    return createFeedItemVM(post, user?._id);
  }, [post, user?._id]);

  const loading = postQuery.isLoading || postQuery.isFetching || isMomentPost;

  const errorText = !postId ? 'Missing postId' : postQuery.isError ? 'Failed to load post' : '';

  const currentPostId: string | undefined = post?._id;

  return (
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
          <Screen
            background="black"
            topInset="none"
            bottomInset="none"
            statusBarStyle="light-content"
            statusBarBackgroundColor="transparent"
          >
            <View className="flex-1 bg-black">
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

              <TouchableOpacity
                className="absolute left-3 z-[9999999]"
                onPress={() => navigation.goBack()}
                style={{ top: top + 8 }}
              >
                <Ionicons name="arrow-back" size={30} color="white" />
              </TouchableOpacity>

              <View className="flex-1 flex-row">
                {vm ? (
                  <View
                    style={{
                      width: viewportWidth,
                      paddingHorizontal: 0,
                    }}
                  >
                    <View className="flex-1">
                      <FeedItem
                        vm={vm}
                        currentIndex={0}
                        index={0}
                        showOnlyPost
                        useTabHeight={false}
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            </View>
          </Screen>

          <PostOptionsBottom
            showDelete={showDelete}
            post={post}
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
  );
};

export default FeedDetailView;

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
