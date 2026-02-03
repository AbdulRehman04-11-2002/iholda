import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import colors from '../../../theme/colors';
import { width } from '../../../utils/helpers';
import Modal from 'react-native-modal';
import FeedItem from '../components/FeedItem';
import { getImageLink, getVideoLink } from '../../../modules/moments/helpers/imageHelpers';
import { text } from '../../../theme/text';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Video, { ResizeMode } from 'react-native-video';
import { toast } from 'sonner-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal';
import {
  useFeedBookmarkMutation,
  useFeedShareMutation,
} from '../../../services/feed/feed.mutation';
import { metProfileApi } from '../../../services/profile/profile.api';
import { FeedActionsProvider } from '../context/FeedActionsContext';
import { createFeedItemVM } from '../adapters/feedItemAdapter';
import type { SocialUserSummary } from '../../../types/SocialTypes';
import { usePostDetailQuery } from '../../../services/feed/feed.query';

const IMG_SIZE = 65;
const SPACING = 16 * 2;

const FeedDetailView = ({ route, navigation }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [data, setData] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const { user } = useSelector(userSelector);
  const routeParams = route?.params ?? {};
  const routeData = routeParams.item;
  const routePostId = routeParams.postId as string | undefined;
  const inferredPostId =
    routePostId ||
    routeData?._id ||
    routeData?.post?._id ||
    routeData?.bookmark?._id ||
    routeData?.bookmark?.post?._id;
  const [postId, setPostID] = useState(inferredPostId);
  const [metId, setMetId] = useState<string>();
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const [item0, setItem0] = useState<any>(routeData);
  const fetchUsersData = item0?.users ? item0?.users : item0;
  const [showDelete, setShowDelete] = useState(true);
  const thumbRef: any = useRef();
  const showOnlyPost = Boolean(routeData?.bookmark?.post || routePostId);

  const sharePostMutation = useFeedShareMutation();
  const [selectedUsers, setSelectedUsers] = useState<
    Array<Pick<SocialUserSummary, '_id' | 'userName' | 'photo'>>
  >([]);
  const [isPostOptionsVisible, setIsPostOptionsVisible] = useState(false);
  const bookmarkPostMutation = useFeedBookmarkMutation();

  const handleBookmarkResponse = (response: any) => {
    const updatedItem0 = { ...item0 };

    const nextPost = response?.data?.post ?? response?.data ?? response?.post ?? null;
    if (!nextPost) {
      console.error('Unexpected response structure:', response);
      return;
    }

    // FeedDetailView can be entered with either a "bookmark wrapper" or a raw post entity.
    const currentPost = updatedItem0?.bookmark?.post ?? updatedItem0?.post ?? updatedItem0;
    if (!currentPost) return;

    if (updatedItem0?.bookmark?.post) {
      updatedItem0.bookmark.post.bookmarkCount = nextPost.bookmarkCount ?? currentPost.bookmarkCount;
      updatedItem0.bookmark.post.isBookmarked =
        typeof nextPost.isBookmarked === 'boolean'
          ? nextPost.isBookmarked
          : !Boolean(currentPost.isBookmarked);
    } else {
      updatedItem0.bookmarkCount = nextPost.bookmarkCount ?? currentPost.bookmarkCount;
      updatedItem0.isBookmarked =
        typeof nextPost.isBookmarked === 'boolean'
          ? nextPost.isBookmarked
          : !Boolean(currentPost.isBookmarked);
    }

    setItem0(updatedItem0);
  };

  const isBookmarking = bookmarkPostMutation.isLoading;

  const handleBookmarkPost = paramsPostId => {
    if (isBookmarking) return;
    bookmarkPostMutation.mutate(postId ? postId : paramsPostId, {
      onSuccess: handleBookmarkResponse,
      onError: error => {
        console.error('Error in bookmarking post:', error);
      },
    });
  };

  const openPostSheet = (
    postID: string,
    id1: any,
    id2: any,
    createdBy: boolean,
    metID?: string
  ) => {
    setMetId(metID);
    setPostID(postID);
    setShowDelete((id1 == user?._id || id2 == user?._id) && createdBy);
    setIsPostOptionsVisible(true);

    // bottomSheetRef.current?.expand();
  };

  const openShare = (id: string) => {
    setPostID(id);
    setIsShareUserListVisible(true);
  };

  const sharePost = () => {
    if (sharePostMutation.isLoading) return;
    const effectivePostId = item0.bookmark?.post?._id ?? postId;
    if (!effectivePostId) return;
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    sharePostMutation.mutate(
      {
        postId: effectivePostId,
        receiver: selectedUsers[0]?._id,
      },
      {
        onSuccess() {
          toast.success('Post shared');
          const updatedItem0 = { ...item0 };
          if (updatedItem0.bookmark?.post) {
            if (updatedItem0.bookmark?.post?.shareCount) {
              updatedItem0.bookmark.post.shareCount += 1;
            }
            setItem0(updatedItem0);
          } else {
            console.error('Bookmark structure is incorrect or post data is missing');
          }
        },
      }
    );
  };

  async function getTwoUserMet() {
    try {
      if (item0?.bookmark?.post) {
        setData([item0?.bookmark]);
        setIsLoading(false);
        return;
      }
      const userId1 = fetchUsersData[0]?.user?._id ? fetchUsersData[0]?.user?._id : user?._id;
      const userId2 = fetchUsersData[1]?.user?._id ? fetchUsersData[1]?.user?._id : user?._id;
      const res = await metProfileApi.getMetsForUsers(userId1, userId2);
      if (!res?.data?.data) {
        setIsLoading(false);
        setErr('No moments found');

        return;
      }

      if (!res?.data?.data?.length) setErr('No moments found');
      setData(res.data.data);
      setIsLoading(false);
    } catch (error) {
      console.error('getTwoUserMet error:', error);
      setErr('Failed to load moments');
      setIsLoading(false);
    }
  }

  const scollToIndex = (index: number) => {
    setActiveIndex(index);
    // topRef?.current?.scrollTo({
    //   x: index * width,
    //   animated: true,
    //   y: 0,
    // });

    if (index * (IMG_SIZE + SPACING) - IMG_SIZE / 2 > width / 2) {
      thumbRef.current?.scrollToOffset({
        offset: index * (IMG_SIZE + SPACING) - width / 2 + IMG_SIZE / 2,
        animated: true,
      });
    } else {
      thumbRef.current?.scrollToOffset({
        offset: 0,
        animated: true,
      });
    }
  };

  function getTimeDifference(dateString: string) {
    const currentDate = new Date();
    const providedDate = new Date(dateString);

    const timeDifferenceInSeconds = Math.floor(
      (currentDate.valueOf() - providedDate.valueOf()) / 1000
    );

    if (timeDifferenceInSeconds <= 86400) {
      return 'Today';
    }

    if (timeDifferenceInSeconds <= 86400 * 2) {
      return 'Yesterday';
    }

    if (timeDifferenceInSeconds < 60) {
      return `${timeDifferenceInSeconds}s`;
    } else if (timeDifferenceInSeconds < 3600) {
      const minutes = Math.floor(timeDifferenceInSeconds / 60);
      return `${minutes}m`;
    } else if (timeDifferenceInSeconds < 86400) {
      const hours = Math.floor(timeDifferenceInSeconds / 3600);
      return `${hours}H`;
    } else if (timeDifferenceInSeconds < 2592000) {
      const days = Math.floor(timeDifferenceInSeconds / 86400);
      return `${days} days ago`;
    } else if (timeDifferenceInSeconds < 31536000) {
      const months = Math.floor(timeDifferenceInSeconds / 2592000);
      return `${months} month ago`;
    } else {
      const years = Math.floor(timeDifferenceInSeconds / 31536000);
      return `${years} year ago`;
    }
  }

  const {
    data: postResponse,
    isLoading: isPostLoading,
    isFetching: isPostFetching,
  } = usePostDetailQuery(inferredPostId);

  useEffect(() => {
    if (!postResponse) return;
    const maybePost = postResponse.data;

    if (!maybePost?._id) {
      setErr('Post not found');
      return;
    }

    const normalizedPost = {
      ...maybePost,
      users:
        maybePost.users ??
        (maybePost.user ? [{ user: maybePost.user }] : []) ??
        (maybePost.metUsers
          ? maybePost.metUsers.map((u: any) => ({ user: u }))
          : []),
    };

    setItem0(normalizedPost);
    setData([normalizedPost]);
    setPostID(normalizedPost._id);
    setErr('');
  }, [postResponse]);

  useEffect(() => {
    if (inferredPostId) {
      setIsLoading(false); // rely on query loader
      return;
    }

    setIsLoading(true);
    void getTwoUserMet();
  }, [inferredPostId]);

  const renderItem = (item: any, index: number) => {
    if (!item) return null;

    const createdBy = item?.met?.createdBy ? item?.met?.createdBy : item?.createdBy;
    const users = item?.users?.map((u: any) => {
      const userObj = Array.isArray(u.user) ? u.user[0] : u.user;
      return { user: userObj };
    });

    const vmBase = createFeedItemVM(item, user?._id);
    if (!vmBase) return null;
    const vm = {
      ...vmBase,
      data: item?.post ?? item,
      users: users ?? vmBase.users,
      metCount: index + 1,
      createdByMe: createdBy === user?._id,
      ratingData: item?.rating,
    };

    return (
      <View
        style={{
          width,
          paddingHorizontal: !showOnlyPost ? 10 : 0,
          display: index === activeIndex ? 'flex' : 'none',
        }}
      >
        <View
          className={`flex-1 ${
            !showOnlyPost ? 'border-white rounded-3xl mt-4 border-2 overflow-hidden' : ''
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

  const loading = isLoading || isPostLoading || isPostFetching;

  return (
    <FeedActionsProvider
      value={{
        openPostOptions: payload =>
          openPostSheet(
            payload.postId,
            payload.userId1,
            payload.userId2,
            payload.createdBy,
            payload.metId
          ),
        openShare,
      }}
    >
      <>
        <View className="absolute top-0 left-0 w-full h-full bg-black">
          {loading || err ? (
            <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
              {loading ? (
                <ActivityIndicator color={colors.saffron} size={'large'} />
              ) : err ? (
                <Text className={text({ type: 'm14', class: 'text-white text-center' })}>
                  {err}
                </Text>
              ) : null}
            </View>
          ) : null}
          {showOnlyPost && (
            <TouchableOpacity
              className="absolute top-8 left-3 z-[9999999]"
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={30} color="white" />
            </TouchableOpacity>
          )}
          <View className="flex-1 flex-row">{data.map(renderItem)}</View>

          {!showOnlyPost ? (
            <View className="flex-row mt-3">
              <FlatList
                ref={thumbRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                data={data}
                keyExtractor={(e, i) => i.toString()}
                renderItem={({ item, index }) => {
                  // console.log('🚀 ~ item:', item?.post?.media);
                  const metCount = index + 1;
                  // let metCount = item?.metCount ? item?.metCount : item?.met?.metCount;
                  // metCount = (metCount == 0 ? 1 : Number(metCount)) - (index + 1);
                  return (
                    <TouchableOpacity onPress={() => scollToIndex(index)} className="items-center">
                      <View
                        className="w-[65] h-[80] bg-black border-2 rounded-xl ml-4 overflow-hidden justify-center items-center"
                        style={{
                          borderColor: activeIndex === index ? '#87ff28' : 'white',
                        }}
                      >
                        {item.post?.media[0]?.mediaType.includes('video') ? (
                          <Video
                            paused={true}
                            resizeMode={ResizeMode.COVER}
                            style={{ width: '100%', height: '100%' }}
                            source={{
                              uri: item?.post?.media[0]?.mediaId,
                            }}
                          />
                        ) : (
                          <Image
                            resizeMode="cover"
                            // className="h-full w-full"
                            className="w-full h-full absolute"
                            source={{
                              uri: item?.post?.media[0]?.mediaId,
                            }}
                          />
                        )}

                        <View
                          style={{
                            ...StyleSheet.absoluteFillObject,
                            backgroundColor: 'rgba(0,0,0,0.3)',
                          }}
                        />

                        <View className="absolute w-full h-full justify-center items-center">
                          <Text className={text({ type: 'r32', class: 'text-white ml-[-5px]' })}>
                            {' '}
                            {metCount}
                          </Text>
                        </View>
                      </View>
                      <Text
                        className={text({
                          type: 'r12',
                          class: 'text-white pl-4 mt-1',
                        })}
                      >
                        {getTimeDifference(data[0]?.post?.createdAt)}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          ) : (
            false
          )}
        </View>
        <PostOptionsBottom
          showDelete={showDelete}
          post={
            data?.[activeIndex]?.met?._id
              ? data?.[activeIndex]?.met?.post?.post
              : data?.[activeIndex]?.post
              ? data?.[activeIndex]?.post
              : item0
          }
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
                <TouchableOpacity className="bg-black w-[70%] rounded-lg" onPress={sharePost}>
                  <Text style={[styles.containerHeadline, { color: 'white' }]}>Share</Text>
                </TouchableOpacity>
              </View>
            </Modal>
          )}
        />
      </>
    </FeedActionsProvider>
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
