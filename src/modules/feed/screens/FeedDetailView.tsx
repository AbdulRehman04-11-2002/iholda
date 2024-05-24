import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused } from '@react-navigation/native';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import Api from '../../../services/Api';
import colors from '../../../theme/colors';
import { height, width, units, wH, wW } from '../../../utils/helpers';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import Modal from 'react-native-modal';
import FeedHeader from '../components/FeedHeader';
import FeedItem from '../components/FeedItem';
import { Post } from '../../../types/PostsTypes';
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

const IMG_SIZE = 65;
const SPACING = 16 * 2;

const FeedDetailView = ({ route, navigation }: any) => {
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [data, setData] = useState<any[]>([]);
  // console.log("🚀 ~ FeedDetailView ~ data:", data)
  const [err, setErr] = useState('');
  // console.log('🚀 ~ file: FeedDetailView.tsx:45 ~ FeedDetailView ~ data:', data);
  // const {} = useAppNavigation<NavigationProp<FeedStackParamList>>();
  const { user } = useSelector(userSelector);
  const { item: routeData } = route.params;
  const [postId, setPostID] = useState(routeData?.bookmark?._id || routeData?.bookmark?.post?._id);
  const [metId, setMetId] = useState<string>();
  // const [postViewWidth, setPostViewWidth] = useState(wW - 10);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const { navigate } = navigation;
  const isFocused = useIsFocused();
  const [item0, setItem0] = useState<any>(routeData);
  console.log(routeData, 'routeData');
  const fetchUsersData = item0?.users ? item0?.users : item0;
  const [showDelete, setShowDelete] = useState(true);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const thumbRef: any = useRef();
  const topRef: any = useRef();
  const showOnlyPost = routeData?.bookmark?.post;

  const { mutate, isLoading: isloading } = useMutation(Api.sharePost);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const snapPoints = useMemo(() => ['20%'], []);
  const bottomSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const { mutate: bookmarkPost, isLoading: isBookmarking } = useMutation(Api.bookMarkPost, {
    onSuccess: (response, variables) => {
      const updatedItem0 = { ...item0 };
      if (updatedItem0.bookmark?.post) {
        if (updatedItem0.bookmark.post.bookmarked) {
          updatedItem0.bookmark.post.bookmarkCount -= 1;
          updatedItem0.bookmark.post.bookmarked = false;
        } else {
          updatedItem0.bookmark.post.bookmarkCount += 1;
          updatedItem0.bookmark.post.bookmarked = true;
        }
        console.log(updatedItem0.bookmark.post, 'post');
        setItem0(updatedItem0);
      } else {
        console.error('Bookmark structure is incorrect or post data is missing');
      }
    },
  });

  const handleBookmarkPost = () => {
    if (isBookmarking) return;
    bookmarkPost({ postId: postId });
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

  // useEffect(() => {
  //   const backAction = () => {
  //     if (navigation.canGoBack()) {
  //       navigation.goBack();
  //       return true;
  //     }
  //     return false;
  //   };

  //   const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

  //   return () => backHandler.remove();
  // }, [navigation]);

  // const closePostSheet = () => {
  //   postOptSheetRef.current?.close();
  // };

  // const onPenSheet = () => {
  //   bottomSheetRef.current?.snapToIndex(0);
  //   // bottomSheetRef.current?.expand();
  // };

  // const closeSheet = () => {
  //   bottomSheetRef.current?.close();
  // };

  const setPostId = () => {
    setIsShareUserListVisible(true);
  };

  const sharePost = () => {
    if (isloading) return;
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    mutate(
      //@ts-ignore
      { postId: item0.bookmark?.post?._id, receiver: selectedUsers[0]?._id },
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
      console.log('🚀 ~ FeedDetailView ~ fetchUsersData:', fetchUsersData);

      const userId1 = fetchUsersData[0]?.user?._id ? fetchUsersData[0]?.user?._id : user?._id;
      const userId2 = fetchUsersData[1]?.user?._id ? fetchUsersData[1]?.user?._id : user?._id;
      const url = Api.baseUrl + `met?userId=${userId1}&userId2=${userId2}`;
      console.log('🚀 ~ getTwoUserMet ~ url:', url);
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
      console.log(res.data.data?.length, 'oioioi');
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

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        pressBehavior={'close'}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
      />
    ),
    []
  );

  useEffect(() => {
    setIsLoading(true);
    getTwoUserMet();
  }, []);

  const renderItem = (item: any, index: number) => {
    // const index = activeIndex;
    // const item = data[activeIndex];
    if (!item) return;
    // console.log('🚀 ~ {data?.map ~ item:', item);
    const isMet = item?.met?._id ? item?.met?._id : item?.met ? item?.met : item?.post?.met;
    const createdBy = item?.met?.createdBy ? item?.met?.createdBy : item?.createdBy;
    const postID = isMet === item?._id ? item?.post?._id : item?._id;
    const isQuizUserdata =
      item?.userQuiz !== undefined && typeof item?.userQuiz?.users[0] !== 'string';

    const quizUsers = isQuizUserdata ? item?.userQuiz?.users?.map((el: any) => ({ user: el })) : [];
    const metUsers =
      isMet && item.met?.users ? item.met?.users?.map((el: any) => ({ user: el })) : [];

    const users = isMet
      ? metUsers
      : isQuizUserdata
      ? quizUsers
      : item?.users
      ? item?.users
      : [{ user: item?.user }];
    const quizzData = item?.userQuiz?.rawQuizData;

    const itemMedia = item?.post?.media ?? [];
    // console.log('🚀 ~ {data?.map ~ itemMedia:', itemMedia);
    // let metCount = item?.metCount ? item?.metCount : item?.met?.metCount;
    // metCount = (metCount == 0 ? 1 : Number(metCount)) - (index + 1);
    const metCount = index + 1;

    // if(index === 3){
    //   console.log('item isMet-----------',isMet);
    //   console.log('item users-----------',item.users ? '@' + item.users[0]?.user?.userName : '@' + item?.user?.userName);

    // }
    return (
      <View
        style={{
          width,
          paddingHorizontal: !showOnlyPost ? 10 : 0,
          display: index === activeIndex ? 'flex' : 'none',
        }}>
        <View
          // onLayout={event => {
          //   const { x, y, width, height } = event.nativeEvent.layout;
          //   // setPostViewWidth(width);
          // }}
          className={`flex-1 ${
            !showOnlyPost ? 'border-white rounded-3xl mt-10 border-2 overflow-hidden' : ''
          }`}>
          <FeedItem
            dispatch={dispatch}
            ratingData={item?.rating}
            createdByMe={createdBy === user?._id}
            loggedInUser={user}
            showCrossIcon={!showOnlyPost}
            onPressPostOpts={openPostSheet}
            isMet={isMet}
            setPostId={setPostId}
            metCount={metCount}
            alldata={[]}
            quizzData={quizzData}
            postId={postID ? postID : item0.bookmark?.post?._id}
            users={users}
            isFocused={isFocused}
            currentIndex={activeIndex}
            index={index}
            data={item?.post ? item?.post : item}
            onPressLike={() => getTwoUserMet()}
            shares={item.post?.shareCount}
            bookmarks={item.post?.bookmarkCount}
            username={
              fetchUsersData[1]?.user?.userName
                ? fetchUsersData[1]?.user?.userName
                : fetchUsersData[0]?.user?.userName
            }
            canGoBack={() => (showOnlyPost ? false : true)}
            useTabHeight={false}
            likes={item.post?.likes?.length}
            comments={item.post?.comments?.length}
            id={postID ? postID : item0.bookmark?.post?._id}
            caption={item.post?.text ?? ''}
            subText={item.post?.subText ?? ''}
            username1={
              item.users ? '@' + item.users[0]?.user?.userName : '@' + item?.user?.userName
            }
            username2={item.users[1] ? '@' + item.users[1]?.user?.userName : ''}
            userpic1={item.users ? item.users[0]?.user?.photo : item?.user?.photo}
            userpic2={item.users ? item.users[1]?.user?.photo : ''}
            userId1={item.users ? item.users[0]?.user?._id : item?.user?._id}
            userId2={item.users ? item.users[1]?.user?._id : ''}
            media={item?.post?.userQuiz ? [item?.post?.userQuiz.recording] : itemMedia}
            image=""
          />
        </View>
      </View>
    );
  };

  return (
    <>
      {/* <FeedHeader /> */}
      {/* {isLoading && (
        <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
          <ActivityIndicator color={colors.saffron} size={'large'} />
        </View>
      )} */}

      {isLoading || err ? (
        <View className="absolute self-center z-40 flex-1 justify-center items-center h-full bg-black-o-30 w-full">
          {isLoading ? (
            <ActivityIndicator color={colors.saffron} size={'large'} />
          ) : err ? (
            <Text className={text({ type: 'm14', class: 'text-white text-center' })}>{err}</Text>
          ) : null}
        </View>
      ) : null}
      {showOnlyPost ? (
        <TouchableOpacity
          className="absolute top-8 left-3 z-[9999999]"
          onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={30} color="white" />
        </TouchableOpacity>
      ) : null}
      <View className="absolute top-0 left-0 w-full h-full bg-black">
        <View
          // showsHorizontalScrollIndicator={false}
          // pagingEnabled
          // onMomentumScrollEnd={({ nativeEvent }) => {
          //   const newIndex = nativeEvent.contentOffset.x / width;
          //   if (newIndex !== activeIndex && newIndex < data.length && newIndex >= 0) {
          //     setActiveIndex(Math.round(newIndex));
          //   }
          // }}
          // nestedScrollEnabled={true}
          // horizontal
          ref={topRef}
          className="flex-1 flex-row">
          {data.map(renderItem)}
        </View>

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
                            uri: getVideoLink(item?.post?.media[0]?.mediaId),
                          }}
                        />
                      ) : (
                        <Image
                          resizeMode="cover"
                          // className="h-full w-full"
                          className="w-full h-full absolute"
                          source={{
                            uri: getImageLink(item?.post?.media[0]?.mediaId),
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
        post={item0}
        sheetRef={postOptSheetRef}
        snapPoints={snapPoints}
        postId={postId}
        bookmarkPost={handleBookmarkPost}
        openShareModal={() => setPostId()}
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

      {/* <BottomSheet
        backdropComponent={renderBackdrop}
        enableContentPanningGesture={true}
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        // onChange={handleSheetChanges}
        handleIndicatorStyle={{ display: 'none' }}
        handleStyle={{ display: 'none' }}
        style={{
          borderRadius: 25,
          overflow: 'hidden',
          zIndex: 9999999999,
        }}
        enablePanDownToClose
        // index={0}
        // snapPoints={snapPoints}
      >
        <View style={styles.contentContainer}>
          <Text onPress={sharePost} style={styles.containerHeadline}>
            Share{' '}
          </Text>

          <TouchableOpacity
            onPress={() => {
              navigate('ReportScreen', { postId, user });
              closeSheet();
            }}
            className="bg-[#9D3939] rounded-full flex-row items-center justify-center px-16 h-[40px] self-center mt-4">
            <Ionicons name="flag" size={18} color="white" />

            <Text className="text-white text-[16px] ml-1">Report</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet> */}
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
