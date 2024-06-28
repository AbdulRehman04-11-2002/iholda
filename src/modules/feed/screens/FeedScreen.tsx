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
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from 'react-query';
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
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Post } from '../../../types/PostsTypes';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { userAppInit } from '../../../hooks/useAppInit';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { setUser } from '../../../store/userDataSlice';
import socketService from '../../../services/Socket';
import { useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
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

const shuffleArray = (array: any[]) => {
  let m = array.length,
    t,
    i;

  while (m) {
    i = Math.floor(Math.random() * m--);

    t = array[m];
    array[m] = array[i];
    array[i] = t;
  }

  return array;
};

const FeedScreen = () => {
  const [currentIndex, setIndex] = useState<any>(0);
  const [refreshing, setRefreshing] = useState(false);
  const [showDelete, setShowDelete] = useState(true);
  const [postId, setPostID] = useState('');
  const [metId, setMetId] = useState<string>();
  const { selectedPost, selectedRestaurant } = useSelector(restaurantReviewSelector);
  const { navigate }: any = useNavigation();
  const { token } = useSelector(tokensSelector);
  const { user } = useSelector(userSelector);
  const queryClient = useQueryClient();
  const { data, refetch, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery(
    'feeds',
    ({ pageParam = 1 }) => Api.getFeed({ pageParam, token }),
    {
      getNextPageParam: (lastPage, pages) => {
        return lastPage.hasNextPage ? lastPage.nextPage : undefined;
      },
    }
  );
  const [selectedUsers, setSelectedUsers] = useState([]);

  const dispatch = useAppDispatch();

  const { refetch: refetchUserData, data: userData } = useQuery(
    'getCurrentUserProfile',
    Api.getUserProfile0
  );
  const flatListRef: React.LegacyRef<FlatList<any>> = useRef(null);
  const { mutate, isLoading: isloading } = useMutation(Api.sharePost);
  const snapPoints = useMemo(() => ['20%'], []);
  const bottomSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const [modalSelectedPost, setModalSelectedPost] = useState<any>(null);
  const { mutate: bookmarkPost, isLoading: isBookmarking } = useMutation(Api.bookMarkPost, {
    onSuccess: (response, variables) => {
      queryClient.setQueryData('feeds', oldData => {
        if (!oldData) return oldData;
        const newData = { ...oldData };
        const postIndex = newData.result.posts.findIndex(post => post._id === variables.postId);
        if (postIndex !== -1) {
          const post = newData.result.posts[postIndex];
          post.bookmarkCount += post.bookmarked ? -1 : 1;
          post.bookmarked = !post.bookmarked;
        }
        return newData;
      });
    },
    onError: error => {
      Toast.show({
        type: 'error',
        text1: 'Bookmark Failed',
        text2: 'Could not bookmark the post. Please try again.',
      });
    },
  });

  const openPostSheet = (
    postID: string,
    id1: any,
    id2: any,
    createdBy: boolean,
    metID?: string,
    data?: any
  ) => {
    setMetId(metID);
    setModalSelectedPost(data);
    setPostID(postID);
    setShowDelete((id1 == user?._id || id2 == user?._id) && createdBy);
    postOptSheetRef.current?.snapToIndex(0);
  };

  const handleBookmarkPost = postId => {
    if (isBookmarking) return;
    bookmarkPost({ postId });
  };

  const closeSheet = () => {
    bottomSheetRef.current?.close();
  };

  const setPostId = (id: string) => {
    setIsShareUserListVisible(true);
    setPostID(id);
  };

  const toTop = () => {
    flatListRef?.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  const sharePost = () => {
    if (isloading) return;
    setSharePostModalVisible(false);
    setIsShareUserListVisible(false);
    mutate(
      { postId: postId, receiver: selectedUsers[0]?._id },
      {
        onSuccess(data) {
          Toast.show({
            type: 'success',
            text1: 'Post shared',
          });
          queryClient.setQueryData('feeds', oldData => {
            if (!oldData) return;
            const newData = { ...oldData };

            const flattenedPosts = newData.pages.flatMap(page => page.posts);
            const postIndex = flattenedPosts.findIndex(post => post._id === postId);
            console.log(postIndex, 'postIndex: ');
            if (postIndex !== -1) {
              flattenedPosts[postIndex].shareCount += 1;
            }

            return newData;
          });
        },
      }
    );
  };

  const isFocused = useIsFocused();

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
        dispatch(
          setUser({
            ...response.data?.data.user,
            plasticAgent: response.data?.data?.plasticAgent,
          })
        );
      })
      .catch(err => console.log(err));
  };

  const { height: newHeight } = useWindowDimensions();

  const ITEM_HEIGHT = newHeight - (newHeight / 100) * 8;

  const onRefresh = () => {
    setRefreshing(true);
    queryClient.setQueryData('feeds', oldData => {
      if (!oldData) return oldData;
      const newData = { ...oldData };
      newData.pages = newData.pages.map(page => {
        return {
          ...page,
          posts: shuffleArray([...page.posts]),
        };
      });
      return newData;
    });
    setRefreshing(false);
  };

  const onEndReached = () => {
    if (hasNextPage) {
      fetchNextPage().then(newData => {
        if (newData) {
          queryClient.setQueryData('feeds', oldData => {
            if (!oldData) return oldData;
            const newDataPages = newData.pages;
            const updatedPages = oldData.pages.concat(newDataPages).map(page => ({
              ...page,
              posts: shuffleArray([...page.posts]),
            }));
            return {
              ...oldData,
              pages: updatedPages,
            };
          });
        }
      });
    }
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
      users = [{ user: item.user[0] }];
    }
    const itemMedia = isMet ? item?.media ?? [] : item?.media;
    const quizzData = item?.userQuiz?.rawQuizData;

    return !itemMedia && !item?.userQuiz ? null : (
      <Pressable
        key={item._id}
        style={{
          width: wW,
          height: Platform.select({
            ios: wH - units.vh * 8,
            android: ITEM_HEIGHT,
          }),
        }}>
        <FeedItem
          createdByMe={item?.met?.createdBy === user?._id}
          currentIndex={currentIndex}
          data={item}
          gotoDetailOnPress={users?.length > 1 ? true : false}
          id={item._id}
          image={imageUri}
          index={index}
          isMet={isMet}
          loggedInUser={userData?.data.user}
          media={item?.userQuiz ? [item.userQuiz.recording] : itemMedia}
          metCount={item?.met?.metCount}
          onPressLike={() => refetch()}
          onPressPostOpts={openPostSheet}
          post={item}
          showOnlyPost={true}
          postId={item?._id}
          quizzData={quizzData}
          ratingData={item?.rating}
          setPostId={setPostId}
          usersData={users}
          users={users}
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
      setRefreshing(false);
    });
    getUpdatedUserData();
  };

  useEffect(() => {
    if (isFocused) {
      dispatch(setRecordButtonFalse());
      getNewData();
    }
  }, [isFocused]);

  return (
    <>
      <FeedHeader />
      {isLoading ||
        (refreshing && Platform.OS === 'ios' ? (
          <View className="absolute self-center z-40 justify-end items-center h-[100px] w-full">
            <ActivityIndicator color={colors.saffron} size={'large'} />
          </View>
        ) : (
          false
        ))}

      <View style={{ flex: 1, backgroundColor: 'black' }}>
        {!setRefreshing && !isLoading && !data?.pages[0]?.posts?.length ? (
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
                : data?.pages?.flatMap(page => page?.posts) ?? []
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
                newIndex < data?.pages?.flatMap(page => page?.posts).length &&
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
            onEndReached={onEndReached}
            onEndReachedThreshold={0.5}
          />
        )}

        <PostOptionsBottom
          showDelete={showDelete}
          callback={getNewData}
          post={modalSelectedPost}
          sheetRef={postOptSheetRef}
          snapPoints={snapPoints}
          bookmarkPost={handleBookmarkPost}
          openShareModal={() => setPostId(postId)}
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
