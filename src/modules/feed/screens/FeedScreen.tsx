import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  Text,
  View,
  useWindowDimensions,
  StyleSheet,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Api from '../../../services/Api';
import colors from '../../../theme/colors';
import BottomSheet from '@gorhom/bottom-sheet';
import Modal from 'react-native-modal';
import FeedHeader from '../components/FeedHeader';
import FeedItem from '../components/FeedItem';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { setUser } from '../../../store/userDataSlice';
import { useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import Toast from 'react-native-toast-message';
import {
  restaurantReviewSelector,
  setSelectedPost,
} from '../../../store/restaurant/restaurantSlice';
import PostOptionsBottom from '../components/PostOptionsBottom';
import {
  removeOldPosts,
  setRecordButtonFalse,
  updateBookmarkCount,
  updateShareCount,
} from '../../../store/uiSlice.ts';
import { SelectUserBottomModal } from '../components/SelectUserBottomModal.tsx';
import { ProductDetailsModal } from '../components/ProductDetailsModal.tsx';
import { setUserInfo } from '../../../store/auth/userSlice';
const FIVE_MINUTES = 5 * 60 * 1000;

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
  const [searchQuery, setSearchQuery] = useState('');
  const [postId, setPostID] = useState('');
  const { selectedPost, selectedRestaurant } = useSelector(restaurantReviewSelector);
  const { navigate }: any = useNavigation();
  const { newPost } = useSelector(state => state.ui);
  const { token } = useSelector(tokensSelector);
  const { user } = useSelector(userSelector);
  const hasInitiallyLoaded = useRef(false);
  const queryClient = useQueryClient();
  const { data, refetch, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['feeds', searchQuery],
    queryFn: ({ pageParam = 1 }: any) => Api.getFeed({ pageParam, token, feedType: searchQuery }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      return lastPage.hasNextPage ? lastPage.nextPage : undefined;
    },
  });
  const [selectedUsers, setSelectedUsers] = useState([]);

  const dispatch = useAppDispatch();

  const { refetch: refetchUserData, data: userData } = useQuery({
    queryKey: ['getCurrentUserProfile'],
    queryFn: Api.getUserProfile0,
  });
  const flatListRef: React.LegacyRef<FlatList<any>> = useRef(null);
  const { mutate, isLoading: isloading } = useMutation({ mutationFn: Api.sharePost });
  const snapPoints = useMemo(() => ['20%'], []);
  const bottomSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  const [sharePostModalVisible, setSharePostModalVisible] = useState(false);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const [modalSelectedPost, setModalSelectedPost] = useState<any>(null);
  const [productDetailsModalVisible, setProductDetailsModalVisible] = useState<boolean>(false);
  const { mutate: bookmarkPost, isLoading: isBookmarking } = useMutation({
    mutationFn: Api.bookMarkPost,
    onSuccess: (response, variables) => {
      queryClient.setQueryData('feeds', oldData => {
        if (!oldData) return oldData;
        const newData = { ...oldData };

        // Check if the post exists in the new posts
        let postIndex = newData.pages[0].posts.findIndex(post => post._id === variables.postId);
        if (postIndex !== -1) {
          const post = newData.pages[0].posts[postIndex];
          post.bookmarkCount += post.isBookmarked ? -1 : 1;
          post.isBookmarked = !post.isBookmarked;
        } else {
          // Iterate through the pages to find the post
          newData.pages = newData.pages.map(page => {
            postIndex = page.posts.findIndex(post => post._id === variables.postId);
            if (postIndex !== -1) {
              const post = page.posts[postIndex];
              post.bookmarkCount += post.isBookmarked ? -1 : 1;
              post.isBookmarked = !post.isBookmarked;
            }
            return page;
          });
        }

        return newData;
      });
      dispatch(updateBookmarkCount(variables.postId));
    },
    onError: error => {
      Toast.show({
        type: 'error',
        text1: 'Bookmark Failed',
        text2: 'Could not bookmark the post. Please try again.',
      });
    },
  });
  console.log(data, 'feedData');
  const openPostSheet = (
    postID: string,
    id1: any,
    id2: any,
    createdBy: boolean,
    metID?: string,
    data?: any
  ) => {
    console.log(postID, 'pipiuy2376');
    setModalSelectedPost(data);
    setPostID(postID);
    setShowDelete((id1 == user?._id || id2 == user?._id) && createdBy);
    postOptSheetRef.current?.snapToIndex(0);
  };

  const handleBookmarkPost = postId => {
    if (isBookmarking) return;
    console.log(postId, 'pupipewe');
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
    console.log(postId, selectedUsers[0]?._id, 'reqobject');
    mutate(
      { postId: postId, receiver: selectedUsers[0]?._id },
      {
        onSuccess(data) {
          Toast.show({
            type: 'success',
            text1: 'Post shared',
          });
          // Update post data
          queryClient.setQueryData('feeds', oldData => {
            if (!oldData) return oldData;
            const newData = { ...oldData };
            // Find and update post in new posts
            const newPostIndex = newPost.findIndex(post => post._id === postId);
            if (newPostIndex !== -1) {
              newPost[newPostIndex].shareCount += 1;
            } else {
              // Find and update post in existing pages
              newData.pages = newData.pages.map(page => {
                const postIndex = page.posts.findIndex(post => post._id === postId);
                if (postIndex !== -1) {
                  const post = page.posts[postIndex];
                  post.shareCount += 1;
                }
                return page;
              });
            }
            return newData;
          });
          dispatch(updateShareCount(postId));
          // Missing line here - need to reset selectedUsers state
          setSelectedUsers([])
        },
        onError(error) {
          console.log(error, 'share error')
          Toast.show({
            type: 'error',
            text1: 'Failed to share post',
            text2: 'Please try again later',
          });
        }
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
        console.log(response , 'userResponse')
       dispatch(setUserInfo({
                   ...response?.data?.data?.user, // Make sure the whole user object is here
                   plasticAgent: response?.data?.plasticAgent,
                 
}));
               dispatch(setUser(response?.data?.data));
      })
      .catch(err => console.log(err));
  };

  const { height: newHeight } = useWindowDimensions();

  const ITEM_HEIGHT = newHeight - (newHeight / 100) * 8;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      // Reset query data before refetching to ensure we get fresh data
      queryClient.resetQueries(['feeds', searchQuery]);
      
      // Refetch data
      await refetch();
      
      // Scroll to top after refresh completes
      toTop();
      
      // Reset current index to show first item
      setIndex(0);
      
      // Update user data while we're at it
      getUpdatedUserData();
    } catch (error) {
      console.error('Refresh error:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to refresh feed',
        text2: 'Please try again later',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const onEndReached = () => {
    if (hasNextPage && !isLoading) {
      fetchNextPage();
    }
  };

  const getShuffledPosts = (posts: any[], newPosts: any[]) => {
    const now = Date.now();
    const recentPosts = newPosts.filter(
      post => now - new Date(post.createdAt).getTime() < FIVE_MINUTES
    );
    const shuffledPosts = shuffleArray(posts);
    dispatch(removeOldPosts());

    return [...recentPosts, ...shuffledPosts];
  };

  
  useEffect(() => {
    if (newPost.length > 0) {
      console.log(newPost, 'newPost');
      queryClient.setQueryData('feeds', oldData => {
        if (!oldData) return;
        const newData = { ...oldData };
        newData.pages[0].posts = [...newPost, ...newData.pages[0].posts];
        return newData;
      });
    }
  }, [newPost, queryClient]);

  const renderItem = ({ item, index }) => {
    if (!item) return null;
    
    const isMet = item.met;
    let users = [];
  
    // Process user data
    if (item?.met?._id && Array.isArray(item.met.metUsers)) {
      users = item.met.metUsers.map((u) => ({ user: u }));
    } else if (item.met && Array.isArray(item.metUsers)) {
      users = item.metUsers.map((u) => ({ user: u }));
    } else if (
      item?.userQuiz &&
      Array.isArray(item.userQuiz.users) &&
      typeof item.userQuiz.users[0] !== 'string'
    ) {
      users = item.userQuiz.users.map((u) => ({ user: u }));
    } else if (Array.isArray(item?.users)) {
      users = item.users.map((u) => ({ user: u }));
    } else if (item?.user) {
      users = [{ user: item.user }];
    }
    
    const itemMedia = isMet && item.met._id ? item?.met?.post?.media : item?.media;
    console.log(itemMedia, 'itemMedia');
    const quizzData = item?.userQuiz?.rawQuizData;
    
    // Always render posts with media, product posts, and join2save posts
    const shouldRender = true; // We'll handle visibility inside the FeedItem component
    
    if (!shouldRender) return null;
    return (
      <Pressable
        key={item._id}
        style={{
          width: '100%',
          height: Platform.select({
            ios: newHeight - (newHeight / 100) * 8,
            android: newHeight - (newHeight / 100) * 8,
          }),
        }}>
        <FeedItem
          createdByMe={item?.met?.createdBy === user?._id}
          currentIndex={currentIndex}
          data={item}
          gotoDetailOnPress={users?.length > 1 ? true : false}
          id={item?.met?.post?._id ? item?.met?.post?._id : item?._id}
          index={index}
          isMet={isMet}
          loggedInUser={userData?.data?.user}
          media={item?.userQuiz ? [item.userQuiz.recording] : itemMedia || []}
          metCount={item?.met?.metCount}
          onPressLike={() => refetch()}
          onPressPostOpts={openPostSheet}
          post={item?.met?.post?._id ? item.met.post : item}
          showOnlyPost={true}
          postId={item?.met?.post?._id ? item?.met?.post?._id : item?._id}
          quizzData={quizzData}
          ratingData={item?.rating}
          setPostId={setPostId}
          usersData={users}
          users={users}
          isProductPost={item?.isJoinToSave || !!item?.product}
        />
      </Pressable>
    );
  };

  const getNewData = useCallback(async () => {
    if (isLoading || refreshing) return; // Prevent concurrent requests
    
    setRefreshing(true);
    try {
      await refetch();
      toTop();
      setIndex(0);
      
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to refresh feed',
        text2: 'Please try again later',
      });
    } finally {
      setRefreshing(false);
    }
  }, [isLoading, refreshing, refetch]);
  useEffect(() => {
    if(isFocused) {
     getUpdatedUserData();
    }
  }, [isFocused]);

  useEffect(() => {
    if (isFocused && !hasInitiallyLoaded.current) {
      dispatch(setRecordButtonFalse());
      getNewData();
      hasInitiallyLoaded.current = true;
    }
  }, [isFocused]);

  const feedData = useMemo(() => {
    const posts = data?.pages?.flatMap(page => page?.posts) ?? [];
    return [...posts];
  }, [data, newPost]);

  return (
    <>
      <FeedHeader refetch={refetch} setSearchQuery={setSearchQuery} searchQuery={searchQuery}/>
      {isLoading ||
        (refreshing && Platform.OS === 'ios' ? (
          <View className="absolute self-center z-40 justify-end items-center h-[100px] w-full">
            <ActivityIndicator color={colors.saffron} size={'large'} />
          </View>
        ) : (
          false
        ))}

      <View style={{ flex: 1, backgroundColor: 'black' }}>
        {!refreshing && !isLoading && !feedData.length ? (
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
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[colors.saffron]} // For Android
              tintColor={colors.saffron} // For iOS
            />
          }
            ref={flatListRef}
            data={selectedPost && Object.keys(selectedPost).length > 0 ? [selectedPost] : feedData}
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
              if (newIndex !== currentIndex && newIndex < feedData.length && newIndex >= 0) {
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
      <ProductDetailsModal isVisible={productDetailsModalVisible} setIsVisible={setProductDetailsModalVisible}/>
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
