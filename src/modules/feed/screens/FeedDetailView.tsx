import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Api from '../../../services/Api';
import colors from '../../../theme/colors';
import { width } from '../../../utils/helpers';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import Modal from 'react-native-modal';
import FeedItem from '../components/FeedItem';
import { getImageLink, getVideoLink } from '../../../modules/moments/helpers/imageHelpers';
import { text } from '../../../theme/text';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import Video, { ResizeMode } from 'react-native-video';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import Toast from 'react-native-toast-message';
import Ionicons from 'react-native-vector-icons/Ionicons';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal';
import { updateBookmarkCount, updateShareCount } from '../../../store/uiSlice';

const IMG_SIZE = 65;
const SPACING = 16 * 2;

const FeedDetailView = ({ route, navigation }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [data, setData] = useState<any[]>([]);
  const [err, setErr] = useState('');
  const dispatch = useDispatch();
  const { user } = useSelector(userSelector);
  const { item: routeData } = route.params;
  const [postId, setPostID] = useState(routeData?.bookmark?._id || routeData?.bookmark?.post?._id);
  const [metId, setMetId] = useState<string>();
  // const [postViewWidth, setPostViewWidth] = useState(wW - 10);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const [item0, setItem0] = useState<any>(routeData);
  const fetchUsersData = item0?.users ? item0?.users : item0;
  const [showDelete, setShowDelete] = useState(true);
  const thumbRef: any = useRef();
  const showOnlyPost = routeData?.bookmark?.post;

  const { mutate, isLoading: isloading } = useMutation({ mutationFn: Api.sharePost });
  const [selectedUsers, setSelectedUsers] = useState([]);
  const snapPoints = useMemo(() => ['20%'], []);

  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const { mutate: bookmarkPost, isLoading: isBookmarking } = useMutation({
    mutationFn: Api.bookMarkPost,
    onSuccess: (response, variables) => {
      const updatedItem0 = { ...item0 };

      if (response.data && response.data.post) {
        const post = response.data.post;
        if (updatedItem0.bookmark?.post) {
          // Update the bookmark count and bookmarked status based on the response
          updatedItem0.bookmark.post.bookmarkCount = post.bookmarkCount;
          updatedItem0.bookmark.post.isBookmarked = !updatedItem0.bookmark.post.isBookmarked;
        } else {
          console.error('Bookmark structure is incorrect or post data is missing');
        }
      } else {
        console.error('Unexpected response structure:', response);
      }
      dispatch(updateBookmarkCount(postId));
      setItem0(updatedItem0);
    },
    onError: error => {
      console.error('Error in bookmarking post:', error);
    },
  });

  const handleBookmarkPost = paramsPostId => {
    if (isBookmarking) return;
    bookmarkPost({ postId: postId ? postId : paramsPostId });
  };

  const openPostSheet = (
    postID: string,
    id1: any,
    id2: any,
    createdBy: boolean,
    metID?: string
  ) => {
    setMetId(metID);
    setShowDelete((id1 == user?._id || id2 == user?._id) && createdBy);
    postOptSheetRef.current?.snapToIndex(0);

    // bottomSheetRef.current?.expand();
  };

  const setPostId = () => {
    setIsShareUserListVisible(true);
  };

  const sharePost = paramsPostId => {
    if (isloading) return;
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    mutate(
      //@ts-ignore
      {
        postId: item0.bookmark?.post?._id ? item0.bookmark?.post?._id : paramsPostId,
        receiver: selectedUsers[0]?._id,
      },
      {
        onSuccess(data) {
          // ToastAndroid.showWithGravity(
          //   'Post shared',
          //   ToastAndroid.SHORT,
          //   ToastAndroid.CENTER,
          // );
          Toast.show({
            type: 'success',
            text1: 'Post shared',
          });
          const updatedItem0 = { ...item0 };
          if (updatedItem0.bookmark?.post) {
            if (updatedItem0.bookmark?.post?.shareCount) {
              updatedItem0.bookmark.post.shareCount += 1;
            }
            dispatch(
              updateShareCount(item0.bookmark?.post?._id ? item0.bookmark?.post?._id : paramsPostId)
            );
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
      const url = Api.baseUrl + `met?userId=${userId1}&userId2=${userId2}`;
      const response = await fetch(url, {
        method: 'GET',
      });

      if (response?.status !== 200) return setIsLoading(false);

      const res = await response.json();
      if (!res?.data?.data) {
        setIsLoading(false);
        setErr('No moments found');

        return;
      }

      if (!res?.data?.data?.length) setErr('No moments found');
      setData(res.data.data);
      setIsLoading(false);
    } catch (error) {
      console.log('~ getTwoUserMet ~ error:', error);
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

  useEffect(() => {
    setIsLoading(true);
    getTwoUserMet();
  }, []);

  const renderItem = (item: any, index: number) => {
    if (!item) return;

    console.log(item?.entityDetails?.media, 'item?.entityDetails?.media');
    console.log(item?.post?.media, 'item?.post?.media');
    const isMet = item?.met?._id ? item?.met?._id : item?.met ? item?.met : item?.post?.met;
    const createdBy = item?.met?.createdBy ? item?.met?.createdBy : item?.createdBy;
    const postID = isMet === item?._id ? item?.post?._id : item?._id;
    const quizzData = item?.userQuiz?.rawQuizData;
    const users = item.users.map((u: any) => {
      // If u.user is an array, take the first element, otherwise use the object directly
      const userObj = Array.isArray(u.user) ? u.user[0] : u.user;
      return { user: userObj };
    });
    const itemMedia = item?.post?.media ? item?.post?.media : item?.entityDetails?.media ? item?.entityDetails?.media : [];
    const metCount = index + 1;
    const post = item?.post?.entityDetails ? item?.post?.entityDetails : item?.post
    console.log(item?.post, 'postiii')
    return (
      <View
        style={{
          width,
          paddingHorizontal: !showOnlyPost ? 10 : 0,
          display: index === activeIndex ? 'flex' : 'none',
        }}>
        <View
          className={`flex-1 ${
            !showOnlyPost ? 'border-white rounded-3xl mt-4 border-2 overflow-hidden' : ''
          }`}>
          <FeedItem
            createdByMe={createdBy === user?._id}
            currentIndex={activeIndex}
            data={item?.post ? item?.post : item}
            id={postID ? postID : item0.bookmark?.post?._id}
            index={index}
            isMet={isMet}
            loggedInUser={user}
            media={item?.post?.userQuiz ? [item?.post?.userQuiz.recording] : itemMedia}
            metCount={metCount}
            onPressLike={() => getTwoUserMet()}
            onPressPostOpts={openPostSheet}
            post={post}
            postId={postID ? postID : item0.bookmark?.post?._id}
            quizzData={quizzData}
            ratingData={item?.rating}
            setPostId={setPostId}
            showOnlyPost={showOnlyPost}
            useTabHeight={false}
            usersData={users}
            users={users}
          />
        </View>
      </View>
    );
  };

  return (
    <>
      <View className="absolute top-0 left-0 w-full h-full bg-black">
        {isLoading || err ? (
          <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
            {isLoading ? (
              <ActivityIndicator color={colors.saffron} size={'large'} />
            ) : err ? (
              <Text className={text({ type: 'm14', class: 'text-white text-center' })}>{err}</Text>
            ) : null}
          </View>
        ) : null}
        {showOnlyPost && (
          <TouchableOpacity
            className="absolute top-8 left-3 z-[9999999]"
            onPress={() => navigation.goBack()}>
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
                      }}>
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
                      })}>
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
        sheetRef={postOptSheetRef}
        snapPoints={snapPoints}
        postId={postId}
        bookmarkPost={handleBookmarkPost}
        openShareModal={setPostId}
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
            style={styles.modal}>
            <View style={styles.modalContent}>
              <TouchableOpacity className="bg-black w-[70%] rounded-lg" onPress={sharePost}>
                <Text style={[styles.containerHeadline, { color: 'white' }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </Modal>
        )}
      />
    </>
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
