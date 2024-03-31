import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
  ViewToken,
  useWindowDimensions,
  StyleSheet,
  BackHandler,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import Api from '../../../services/Api';
import colors from '../../../theme/colors';
import { height, units, wH, wW, windowSizes } from '../../../utils/helpers';
import FeatherIcons from 'react-native-vector-icons/Feather';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import IonIcons from 'react-native-vector-icons/Ionicons';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import Modal from 'react-native-modal';

import FeedHeader from '../components/FeedHeader';
import FeedItem from '../components/FeedItem';
import JobFeedItem from '../components/JobFeedItem';
import { FeedStackParamList } from '../FeedStackNavigator';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Post } from '../../../types/PostsTypes';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { userAppInit } from '../../../hooks/useAppInit';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { setUser } from '../../../store/userDataSlice';
import SwiperFlatList from 'react-native-swiper-flatlist';
import socketService from '../../../services/Socket';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import { TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';
import {
  restaurantReviewSelector,
  setSelectedPost,
} from '../../../store/restaurant/restaurantSlice';
import PostOptionsBottom from '../components/PostOptionsBottom';
import { setRecordButtonFalse } from '../../../store/uiSlice.ts';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal.tsx';
import { progressSelector } from '../../../store/postProgress/progressSelector';
import { progressState } from '../../../store/postProgress/progressSlice';
import CircularProgress from 'react-native-circular-progress-indicator';
import mime from 'mime';
import Video from 'react-native-video';

const FeedScreen = () => {
  const [currentIndex, setIndex] = useState<any>(0);
  const [refreshing, setRefreshing] = useState(false);
  const [showDelete, setShowDelete] = useState(true);
  const [postId, setPostID] = useState('');
  const [metId, setMetId] = useState<string>();
  const { selectedPost, selectedRestaurant } = useSelector(restaurantReviewSelector);
  const { navigate }: any = useNavigation();

  const { user } = useSelector(userSelector);
  const queryClient = useQueryClient();
  const { data, refetch, isLoading } = useQuery('feeds', Api.getFeed);
  const [voices, setSound] = useState<(any | undefined)[]>([]);
  const postsProgresses = useSelector(progressSelector);
  const [selectedUsers, setSelectedUsers] = useState([]);

  const dispatch = useAppDispatch();
  const { top } = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();

  const { refetch: refetchUserData, data: userData } = useQuery(
    'getCurrentUserProfile',
    Api.getUserProfile0
  );
  const flatListRef: React.LegacyRef<FlatList<any>> = useRef(null);
  const { mutate, isLoading: isloading } = useMutation(Api.sharePost);
  const snapPoints = useMemo(() => ['20%'], []);
  const bottomSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [isShareOptionsVisible, setIsShareOptionsVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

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
    postOptSheetRef.current?.snapToIndex(0);

    // bottomSheetRef.current?.expand();
  };

  const closeSheet = () => {
    bottomSheetRef.current?.close();
  };

  const setPostId = (id: string) => {
    setIsShareUserListVisible(true);
    setIsShareOptionsVisible(true);
    setPostID(id);
  };

  const toTop = () => {
    // use current
    flatListRef?.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  const sharePost = () => {
    if (isloading) return;
    setIsShareOptionsVisible(false);
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    mutate(
      //@ts-ignore
      { postId: postId, receiver: selectedUsers[0]?._id },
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

          // queryClient.setQueryData('feeds', (prevData: any) => {
          //   // Find the index of the feed item to update
          //   const index = prevData?.result?.posts.findIndex(
          //     (feedItem: any) => feedItem._id === postId
          //   );
          //   if (index !== -1) {
          //     const newData = [...prevData];
          //     newData[index].shareCount += 1;
          //     return newData;
          //   }
          //   return prevData;
          // });
        },
      }
    );
  };

  const isFocused = useIsFocused();
  // const { status } = userAppInit();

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
  }, [selectedPost, navigate, selectedRestaurant, dispatch]);

  const getUpdatedUserData = async () => {
    await refetchUserData()
      .then(response => {
        dispatch(setUser(response?.data?.data.user));
      })
      .catch(err => console.log(err));
  };

  const { height: newHeight } = useWindowDimensions();
  // console.log("🚀 ~ file: FeedScreen.tsx:58 ~ FeedScreen ~ kdj:", kdj)

  const ITEM_HEIGHT = newHeight - (newHeight / 100) * 8;
  // console.log("🚀 ~ file: FeedScreen.tsx:61 ~ FeedScreen ~ height:", height)
  // units.vh * 8
  const onRefresh = () => {
    setRefreshing(true);
    setIndex(undefined);
    refetch().finally(() => {
      setIndex(0);
      // toTop();
      setRefreshing(false);
    });
  };

  const renderItem = ({ item, index }: any) => {
    const imageUri = getImageLink(item.media[0]?.mediaId);

    const isMet = item?.met?._id;
    let users = [];
    if (item?.met?._id && Array.isArray(item.met.users)) {
      users = item.met.users.map((u: any) => ({ user: u }));
    } else if (
      item?.userQuiz &&
      Array.isArray(item.userQuiz.users) &&
      typeof item.userQuiz.users[0] !== 'string'
    ) {
      users = item.userQuiz.users.map((u: any) => ({ user: u }));
    } else if (Array.isArray(item?.users)) {
      users = item.users.map((u: any) => ({ user: u }));
    } else if (item?.user) {
      users = [{ user: item.user }];
    }
    const itemMedia = isMet ? item?.media ?? [] : item?.media;

    const quizzData = item?.userQuiz?.rawQuizData;

    return !itemMedia && !item?.userQuiz ? null : (
      <Pressable
        key={item._id}
        // onPress={() => navigate('FeedDetailView', {item})}
        style={{
          width: wW,
          height: Platform.select({
            ios: wH - units.vh * 8,
            android: ITEM_HEIGHT,
          }),
          // marginTop: top,
        }}>
        <FeedItem
          loggedInUser={userData?.data.user}
          dispatch={dispatch}
          ratingData={item?.rating}
          onPressPostOpts={openPostSheet}
          createdByMe={item?.met?.createdBy === user?._id}
          isMet={isMet}
          metCount={item?.met?.metCount}
          setPostId={setPostId}
          quizzData={quizzData}
          postId={item?._id}
          users={users}
          isFocused={isFocused}
          currentIndex={currentIndex}
          index={index}
          shares={item.shareCount}
          bookmarks={item.bookmarkCount}
          gotoDetailOnPress={users?.length > 1 ? true : false}
          likes={item.likes?.length}
          onPressLike={() => refetch()}
          comments={item.comments?.length}
          id={item._id}
          caption={item.text ?? ''}
          subText={item.subText ?? ''}
          image={imageUri}
          media={item?.userQuiz ? [item.userQuiz.recording] : itemMedia}
          data={item}
          username1={'@' + users[0]?.user?.userName}
          username2={users[1] ? '@' + users[1]?.user.userName : ''}
          userpic1={users[0]?.user?.photo}
          userpic2={users[1] ? users[1]?.user?.photo : ''}
          userId1={users[0]?.user?._id}
          userId2={users[1] ? users[1]?.user?._id : ''}
          audio={item?.audio?.mediaId}
          alldata={data?.result?.posts}
        />
      </Pressable>
    );
  };

  const shareModalIcons = [
    { name: 'flag', label: 'Report', iconComponent: IonIcons },
    { name: 'download', label: 'Save video', iconComponent: FeatherIcons },
    { name: 'shield', label: 'Not interested', iconComponent: SimpleLineIcons },
    { name: 'upload', label: 'Share to', iconComponent: FeatherIcons },
    { name: 'bookmark', label: 'Save', iconComponent: IonIcons },
  ];

  const getNewData = () => {
    setIndex(undefined);

    refetch().finally(() => {
      setIndex(0);
      toTop();
    });
    getUpdatedUserData();
  };

  useEffect(() => {
    if (isFocused) {
      dispatch(setRecordButtonFalse());
      getNewData();
    }
  }, [isFocused]);

  useEffect(() => {
    socketService.emit(`getNotificationsCount`, {
      userId: user?._id,
    });
  }, []);

  // const onViewCallBack = useCallback(viewableItems => {
  //   console.log(viewableItems);
  //   // Use viewable items in state or as intended
  // }, []); // any dependencies that require the function to be "redeclared"

  // const viewConfigRef = useRef({
  //   waitForInteraction: true,
  //   viewAreaCoveragePercentThreshold: 100,
  // });

  return (
    <>
      {/* {__DEV__ && <View style={{ height: StatusBar.currentHeight, backgroundColor: 'black' }} />} */}
      <FeedHeader />
      {isLoading ||
        (refreshing && Platform.OS === 'ios' ? (
          <View className="absolute self-center z-40  justify-end items-center h-[100px]  w-full">
            <ActivityIndicator color={colors.saffron} size={'large'} />
          </View>
        ) : (
          false
        ))}

      <View className="absolute top-[102px] left-5 gap-1">
        {postsProgresses.map(
          (e: progressState) =>
            !e.isCompleted && (
              <View key={e.id} className="rounded-full z-[999999] overflow-hidden">
                {mime.getType(e.thumbnail)?.toLowerCase()?.includes('video') ? (
                  <Video
                    resizeMode="cover"
                    paused
                    source={{
                      uri: e.thumbnail,
                    }}
                    style={{ position: 'absolute', width: '100%', height: '100%' }}
                  />
                ) : (
                  <Image
                    source={{
                      uri: e.thumbnail.includes('file://') ? e.thumbnail : 'file://' + e.thumbnail,
                    }}
                    className="absolute w-full h-full"
                  />
                )}
                <CircularProgress
                  value={e.progress}
                  inActiveStrokeColor={'#ffff'}
                  inActiveStrokeOpacity={1}
                  progressValueColor={'#fff'}
                  valueSuffix={'%'}
                  activeStrokeWidth={2}
                  inActiveStrokeWidth={2}
                  radius={20}
                  progressValueFontSize={11}
                  valueSuffixStyle={{ fontSize: 11 }}
                  progressValueStyle={{ fontWeight: '500' }}
                  onAnimationComplete={() => {
                    // alert('callback');
                  }}
                />
              </View>
            )
        )}
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: 'black',
        }}>
        {!isLoading && !data?.result?.posts?.length ? (
          <View
            style={{
              flex: 1,
              backgroundColor: 'white',
              justifyContent: 'center',
              alignItems: 'center',
              opacity: 0.9,
            }}>
            <Text
              style={{
                fontSize: 16,
                color: 'black',
                width: '70%',
                textAlign: 'center',
              }}>
              Follow some users or make post to get started.
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={
              selectedPost && Object.keys(selectedPost).length > 0
                ? [selectedPost]
                : data?.result?.posts ?? []
            }
            className="bg-black"
            renderItem={renderItem}
            windowSize={Platform.select({
              ios: 8,
              android: 2,
            })}
            initialNumToRender={Platform.select({
              ios: 4,
              android: 2,
            })}
            maxToRenderPerBatch={Platform.select({
              ios: 4,
              android: 2,
            })}
            viewabilityConfig={{
              minimumViewTime: 100,
              waitForInteraction: true,
              itemVisiblePercentThreshold: 50,
            }}
            onMomentumScrollEnd={({ nativeEvent }) => {
              const newIndex = nativeEvent.contentOffset.y / ITEM_HEIGHT;
              if (
                newIndex !== currentIndex &&
                newIndex < data?.result?.posts.length &&
                newIndex >= 0
              ) {
                setIndex(Math.round(newIndex));
                closeSheet();
              }
            }}
            pagingEnabled
            decelerationRate="fast"
            snapToAlignment="start"
            refreshing={refreshing}
            refreshControl={<RefreshControl onRefresh={onRefresh} refreshing={refreshing} />}
          />
        )}

        <PostOptionsBottom
          showDelete={showDelete}
          callback={getNewData}
          metId={metId}
          postId={postId}
          sheetRef={postOptSheetRef}
          snapPoints={snapPoints}
        />

        <Modal
          isVisible={isShareOptionsVisible}
          onSwipeComplete={() => setIsShareOptionsVisible(false)}
          swipeDirection={['down']}
          backdropOpacity={0.1}
          onBackdropPress={() => setIsShareOptionsVisible(false)}
          style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.containerHeadline}>Share</Text>
            <View className="flex-row justify-between items-start">
              {shareModalIcons.map(icon => (
                <TouchableOpacity key={icon.label} className="flex flex-col items-center w-1/5">
                  <View className="p-2 rounded-full bg-[#7f7f7f]">
                    <icon.iconComponent name={icon.name} size={20} color="white" />
                  </View>
                  <Text className="text-[10px] mt-1 text-center">{icon.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
        <SelectUserBottomModal
          selectedUsers={selectedUsers}
          setSelectedUsers={setSelectedUsers}
          isVisible={isShareUserListVisible}
          setIsVisible={setIsShareUserListVisible}
          setSharePostModal={setSharePostModalVisible}
        />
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
      </View>
    </>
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
