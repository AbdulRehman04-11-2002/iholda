import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Header from '../../../components/Header/Header';
import CommonActivity from '../components/CommonActivity';
import MultipleUsersActivity from '../components/MultipleUsersActivity';
import OrderActivity from '../components/OrderActivity';
import SharedMomentActivity from '../components/SharedMomentActivity';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectNotification } from '../../../store/notification/notificationSlice';
import { selectUser } from '../../../store/userDataSlice';
import colors from '../../../theme/colors';
import socketService from '../../../services/client/Socket';
import { userSelector } from '../../../store/auth/userSelectors';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import LiveUsersList from '../components/LiveUsersList';
import { sW } from '../../../utils/helpers';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { Calendar } from 'react-native-calendars';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {
  setChannelName,
  setStreamRole,
  setStreamType,
  setStreamToken,
} from '../../../store/golive';
import { toast } from 'sonner-native';
import JoinLiveModal from '../../moments/components/JoinLiveModal';
import { useUserOrdersQuery } from '../../../services/cart/cart.query';
import { useMarkNotificationAsReadMutation } from '../../../services/notifications/notifications.mutation';
import { useNotificationsInfiniteQuery } from '../../../services/notifications/notifications.query';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import { SOCKET_EVENTS } from '../../../services/socket/events';
import Screen from '../../../components/Screen';
import {
  getOrderDetailsRouteName,
  isWishOrder,
  usesGiftOrderDetailsScreen,
} from '../../../utils/order';
import { runOnJS } from 'react-native-reanimated';

const SWIPE_TAB_THRESHOLD = 48;

const ActivityScreen = () => {
  const TABS = ['Social', 'Orders'];
  const { user } = useSelector(userSelector);
  const { channelName } = useSelector((state: any) => state.goLive);
  const [selectedTab, setSelectedTab] = useState(TABS[0]);
  const [isJoinLiveModal, setIsJoinLiveModal] = useState(false);
  const [liveStreamData, setLiveStreamData] = useState<any[]>([]);
  const [livePage, setLivePage] = useState(1);
  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [liveHasNextPage, setLiveHasNextPage] = useState(true);
  const navigation: any = useNavigation();
  const userData = useSelector(selectUser);
  const { streamRole } = useSelector((state: any) => state.goLive);

  const isFocused = useIsFocused();
  const dispatch = useDispatch();
  const selectedTabIndex = TABS.indexOf(selectedTab);

  function getTimeDifference(dateString: string) {
    const currentDate = new Date();
    const providedDate = new Date(dateString);

    let timeDifferenceInSeconds = Math.floor(
      (currentDate.getTime() - providedDate.getTime()) / 1000
    );

    if (timeDifferenceInSeconds < 0) {
      timeDifferenceInSeconds = Math.abs(timeDifferenceInSeconds);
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
      return `${days}D`;
    } else if (timeDifferenceInSeconds < 31536000) {
      const months = Math.floor(timeDifferenceInSeconds / 2592000);
      return `${months}M`;
    } else {
      const years = Math.floor(timeDifferenceInSeconds / 31536000);
      return `${years}Y`;
    }
  }

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useNotificationsInfiniteQuery();
  const agoraTokenMutation = useAgoraTokenMutation();
  const markNotificationAsReadMutation = useMarkNotificationAsReadMutation(user?._id);
  console.log(data?.pages, 'notifications data');
  const renderFooter = () => (isFetchingNextPage ? <ActivityIndicator /> : null);
  const notifications = useMemo(() => {
    const flat = data?.pages?.flatMap(page => page?.data ?? []) ?? [];
    const seen = new Set<string>();

    return flat.filter((item: any, index: number) => {
      const id = item?._id ? String(item._id) : `fallback-${index}-${item?.createdAt ?? ''}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [data?.pages]);

  const isMe = id => id === user?._id;
  const navigateToUserProfile = item => {
    const isCurrentUser = isMe(item ?? '');
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(item));
    }
    navigation.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  };

  const getTargetPostId = useCallback((notification: any) => {
    return (
      notification?.post?._id ??
      notification?.post?.post?._id ??
      notification?.met?.post?._id ??
      notification?.postId ??
      notification?._id // fallback if the activity itself is a post shape
    );
  }, []);

  const openFeedDetail = useCallback(
    (notification: any) => {
      const targetPostId = getTargetPostId(notification);
      const isMomentNotification =
        Boolean(notification?.met?.post?._id) ||
        Boolean(notification?.post?.met) ||
        (Array.isArray(notification?.post?.metUsers) && notification.post.metUsers.length >= 2);

      if (!targetPostId) {
        console.warn('Unable to open detail view – missing postId', notification);
        return;
      }

      navigation.navigate(isMomentNotification ? 'MomentDetailView' : 'FeedDetailView', {
        postId: targetPostId,
      });
    },
    [getTargetPostId, navigation]
  );

  const handlePress = (notification: any, treeId?: any) => {
    console.log(notification, 'showTheF');
    dispatch(selectNotification(notification));
    if (treeId) {
      navigation.navigate('AcceptReferenceStack', {
        screen: 'ConfirmReference',
        params: { treeId, notification },
      });
    } else if (notification.type === 'Reference-Check') {
      //TODO UNCOMMENT
      navigation.navigate('AcceptReferenceStack');
    }
  };

  const getNotificationContainerClassName = useCallback(
    (notification: any) =>
      `rounded-2xl px-3 py-2.5 ${notification?.isRead ? 'opacity-60' : 'bg-[#F5F5F5]'}`,
    []
  );

  const handleNotificationTap = useCallback(
    (notification: any, onAfterPress?: () => void) => {
      const notificationId = notification?._id ? String(notification._id) : '';
      if (notificationId && !notification?.isRead) {
        markNotificationAsReadMutation.mutate(notificationId);
      }
      onAfterPress?.();
    },
    [markNotificationAsReadMutation]
  );

  useEffect(() => {
    socketService.emit(SOCKET_EVENTS.GET_NOTIFICATIONS_COUNT, { userId: user?._id });
  }, []);

  // Refetch notifications when coming to Activity screen with Social tab selected
  useEffect(() => {
    // Only fetch initial data when component mounts or comes into focus
    if (isFocused) {
      // Reset state when refocusing
      setLiveStreamData([]);
      setLivePage(1);
      setLiveHasNextPage(true);
      setIsFetchingLive(false);

      // Initial fetch
      socketService.emit(SOCKET_EVENTS.GET_LIVE_STREAMS, { userId: user?._id, page: 1, limit: 10 });
      socketService.on(SOCKET_EVENTS.GET_LIVE_STREAMS, handleLiveStreams);
    }

    // Clean up function
    return () => {
      socketService.removeListener(SOCKET_EVENTS.GET_LIVE_STREAMS, handleLiveStreams);
    };
  }, [isFocused, user?._id]);

  const handleLiveStreams = useCallback(data => {
    console.log(data, 'handleLive');
    if (data?.data?.length) {
      setLiveStreamData(prev => {
        // Create a new array to avoid duplicate entries
        const existingIds = new Set(prev.map(item => item._id));
        const newItems = data.data.filter(item => !existingIds.has(item._id));
        return [...prev, ...newItems];
      });

      setLivePage(prev => prev + 1);
      if (data.data.length < 10) {
        setLiveHasNextPage(false); // No more pages
      }
    } else {
      setLiveHasNextPage(false); // No more pages
    }

    setIsFetchingLive(false);
  }, []);
  const isViewerLive = async (channelName, streamToken = null, streamType, role = 'subscriber') => {
    if (!channelName) {
      toast.error('Error', { description: 'Invalid channel information' });
      return;
    }

    console.log('Connecting to channel:', channelName);

    // Update redux state
    if (streamToken) dispatch(setStreamToken(streamToken));
    dispatch(setChannelName(channelName));
    dispatch(setStreamRole(role));
    dispatch(setStreamType(streamType ?? 'casual'));

    const data = {
      channelName,
      role: role,
      userId: user?._id,
    };

    const response = await agoraTokenMutation.mutateAsync(data);
    console.log(response, 'AGoraResponse');
    console.log(streamType, 'Streamtype');
    if (streamType === 'sell') {
      navigation.navigate('UnifiedLiveScreen', {
        mode: 'sell',
        isViewer: true,
        tokenOfAgora: response?.data?.token,
        source: 'activity',
      });
    } else {
      navigation.navigate('UnifiedLiveScreen', {
        mode: 'casual',
        isViewer: true,
        tokenOfAgora: response?.data?.token,
        source: 'activity',
      });
    }
  };

  const handleLoadMoreLives = useCallback(() => {
    if (!isFetchingLive && liveHasNextPage) {
      setIsFetchingLive(true);
      socketService.emit(SOCKET_EVENTS.GET_LIVE_STREAMS, {
        userId: user?._id,
        page: livePage,
        limit: 10,
      });
    }
  }, [isFetchingLive, liveHasNextPage, livePage, user?._id]);

  // Fix 4: Remove the problematic useEffect that was causing issues
  // Delete or comment out this useEffect:

  const setTabByIndex = useCallback(
    (nextIndex: number) => {
      const boundedIndex = Math.max(0, Math.min(nextIndex, TABS.length - 1));
      const nextTab = TABS[boundedIndex];
      if (!nextTab || nextTab === selectedTab) return;
      setSelectedTab(nextTab);
    },
    [TABS, selectedTab]
  );

  const handleTabSwipe = useCallback(
    (translationX: number, velocityX: number) => {
      const isStrongSwipe = Math.abs(translationX) >= SWIPE_TAB_THRESHOLD || Math.abs(velocityX) > 700;
      if (!isStrongSwipe) return;
      if (translationX < 0) {
        setTabByIndex(selectedTabIndex + 1);
      } else if (translationX > 0) {
        setTabByIndex(selectedTabIndex - 1);
      }
    },
    [selectedTabIndex, setTabByIndex]
  );

  const tabSwipeGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onFinalize(event => {
      runOnJS(handleTabSwipe)(event.translationX, event.velocityX);
    });

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        <Header
          centerComponent={
            <Text className="text-black text-30 font-bold align-center">Activity</Text>
          }
        />
        <View className="flex-row items-center content-center" style={{ width: sW }}>
          {TABS.map(el => {
            const isSelected = selectedTab === el;
            return (
              <TouchableOpacity
                onPress={() => {
                  setSelectedTab(el);
                }}
                style={{
                  width: '50%',
                  paddingVertical: 12,
                  justifyContent: 'center',
                  alignContent: 'center',
                  alignItems: 'center',
                  borderBottomWidth: isSelected ? 2.5 : 1,
                  borderColor: isSelected ? '#000' : '#C8C8C8',
                }}
              >
                <Text
                  style={{
                    color: isSelected ? '#000' : '#999',
                    fontSize: 16,
                    fontWeight: isSelected ? '700' : '500',
                  }}
                >
                  {el}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <GestureDetector gesture={tabSwipeGesture}>
          <View className="flex-1">
            {selectedTab === TABS[0] ? (
              <FlatList
                showsVerticalScrollIndicator={false}
                style={{ flex: 1, marginVertical: 10 }}
                data={notifications}
                keyExtractor={(n, idx) => String(n?._id ?? `notification-${idx}`)}
                refreshControl={<RefreshControl onRefresh={() => refetch()} refreshing={isLoading} />}
                ListHeaderComponent={
                  liveStreamData.length > 0 ? (
                    <View style={{ paddingHorizontal: 8 }}>
                      <LiveUsersList
                        onpress={isViewerLive}
                        data={liveStreamData}
                        onEndReached={handleLoadMoreLives}
                        isFetching={isFetchingLive}
                      />
                    </View>
                  ) : undefined
                }
                ListEmptyComponent={
                  <View
                    style={{
                      alignItems: 'center',
                      paddingTop: 40,
                      opacity: 0.9,
                    }}
                  >
                    {isLoading ? (
                      <ActivityIndicator
                        style={{ marginBottom: 40 }}
                        color={colors.saffron}
                        size="large"
                      />
                    ) : (
                      <Text style={{ fontSize: 16, color: 'black' }}>No Activity found.</Text>
                    )}
                  </View>
                }
                renderItem={({ item }) => {
                  const content =
                    item.type === 'Met' ? (
                      <SharedMomentActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        avatars={{
                          user1: item?.met?.users[0]?.user?.photo,
                          user2: item?.met?.users[1]?.user?.photo,
                        }}
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                        momentThumbnail={
                          item.post?.mediaType === 'image' ? item.post?.media[0]?.mediaId : ''
                        }
                        title={item.title}
                        subTitle={item.body}
                        time={getTimeDifference(item.createdAt)}
                        onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                        onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
                      />
                    ) : item.type === 'Reference-Check' ? (
                      <MultipleUsersActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        lastUserUsername=""
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        user1Photo={item?.sender?.photo}
                        user2Photo={userData?.photo}
                        onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                        onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                        momentThumbnail={
                          item?.post?.mediaType?.includes('image')
                            ? item?.post?.media?.[0]?.mediaId
                            : ''
                        }
                        onPress={() => handleNotificationTap(item, () => handlePress(item))}
                      />
                    ) : item.type === 'Invite' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() => handleNotificationTap(item)}
                      />
                    ) : item.type === 'Shared' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        time={getTimeDifference(item.createdAt)}
                        title={item.title}
                        subTitle={item.body}
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                        postThumbnail={
                          item?.post?.mediaType?.includes('image')
                            ? item?.post?.media?.[0]?.mediaId
                            : ''
                        }
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                      />
                    ) : item.type === 'Post-Downloaded' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        time={getTimeDifference(item.createdAt)}
                        title={item.title}
                        subTitle={item.body}
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                        postThumbnail={
                          item?.post?.mediaType?.includes('image')
                            ? item?.post?.media[0]?.mediaId
                            : ''
                        }
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                      />
                    ) : item.type === 'Comment-Post' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                      />
                    ) : item.type === 'Plastic-Deposit' ||
                      item.type === 'Verification' ||
                      item.type === 'Like-Post' ||
                      item.type === 'Amount-Withdrawn' ||
                      item.type === 'Reward_CP' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() => handleNotificationTap(item)}
                      />
                    ) : item.type === 'Like-Met' ? (
                      <MultipleUsersActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                        time={getTimeDifference(item.createdAt)}
                        user1Photo={item?.met?.users[0]?.user?.photo}
                        user2Photo={item?.met?.users[1]?.user?.photo}
                        onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                        onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
                        title={item.title}
                        lastUserUsername=""
                        subTitle={item.body}
                        momentThumbnail={
                          item?.post?.mediaType?.includes('image')
                            ? item?.post?.media?.[0]?.mediaId
                            : ''
                        }
                      />
                    ) : item.type === 'Reference-Accepted' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() =>
                          handleNotificationTap(item, () => navigateToUserProfile(item?.sender?._id))
                        }
                      />
                    ) : item.type === 'Followed' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() =>
                          handleNotificationTap(item, () => navigateToUserProfile(item?.sender?._id))
                        }
                      />
                    ) : item.type === 'Boost-Like' ? (
                      <MultipleUsersActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        lastUserUsername=""
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        user1Photo={item?.sender?.photo}
                        user2Photo={userData?.photo}
                        onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                        onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                        momentThumbnail={
                          item?.post?.mediaType?.includes('image')
                            ? item?.post?.media?.[0]?.mediaId
                            : ''
                        }
                        onPress={() => handleNotificationTap(item, () => openFeedDetail(item))}
                      />
                    ) : item.type === 'New-Restaurant' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.restaurant?.coverImage?.mediaId,
                        }}
                        onPressAvatar={() =>
                          navigation.navigate('RestaurentDetail', { item: item.restaurant })
                        }
                        onPress={() => {
                          handleNotificationTap(item, () =>
                            navigation.navigate('RestaurentDetail', { item: item.restaurant })
                          );
                        }}
                      />
                    ) : item.type === 'New-Livestream' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() => {
                          handleNotificationTap(item, () => {
                            const stream = item.liveStream;
                            if (stream && !stream.isEnded) {
                              isViewerLive(stream.channelName, stream.streamToken, stream.streamType);
                            } else {
                              toast.info('This live stream may have ended.');
                            }
                          });
                        }}
                      />
                    ) : item.type === 'Share-Stream' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() => {
                          handleNotificationTap(item, () => {
                            const stream = item.liveStream;
                            if (stream && !stream.isEnded) {
                              isViewerLive(stream.channelName, stream.streamToken, stream.streamType);
                            } else {
                              toast.info('This live stream has ended');
                            }
                          });
                        }}
                      />
                    ) : item.type === 'Request-For-Cohost' ? (
                      <CommonActivity
                        containerClassName={getNotificationContainerClassName(item)}
                        title={item.title}
                        time={getTimeDifference(item.createdAt)}
                        subTitle={item.body}
                        avatars={{
                          user1: item?.sender?.photo,
                        }}
                        onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                        onPress={() => {
                          handleNotificationTap(item, () => {
                            dispatch(setStreamRole(item));
                            dispatch(setChannelName(item?.liveStream.channelName));
                            setIsJoinLiveModal(true);
                          });
                        }}
                      />
                    ) : null;
                  return content ? <View style={{ paddingHorizontal: 24 }}>{content}</View> : null;
                }}
                onEndReached={() => {
                  if (hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                  }
                }}
                onEndReachedThreshold={0.65}
                ListFooterComponent={renderFooter}
              />
            ) : (
              <Orders />
            )}
          </View>
        </GestureDetector>
        <JoinLiveModal
          visible={isJoinLiveModal}
          onClose={() => setIsJoinLiveModal(false)}
          modalHeading="Join Live"
          image1={streamRole?.sender?.photo}
          image2={streamRole?.receiver?.photo}
          modalText={`@${streamRole?.body}`}
          modalText2="Your followers will be notified that you are going live"
          buttonText="Reject"
          buttonText1="Accept"
          // singleButton={true}
          onPressButton={() => setIsJoinLiveModal(false)}
          onPressButton1={() => {
            setIsJoinLiveModal(false);
            isViewerLive(channelName, null, streamRole?.streamType, 'publisher');
          }}
        />
      </View>
    </Screen>
  );
};

export default ActivityScreen;

const Orders = () => {
  const navigation: any = useNavigation();
  const [selectedDate, setSelectedDate] = useState('');
  const [calendarVisible, setCalendarVisible] = useState(false);
  const currentUserId = useSelector((state: any) => state.user?.user?._id ?? state.user?._id);

  const { data: orderResponse, isLoading, isRefetching, refetch } = useUserOrdersQuery();

  const orders = useMemo(() => {
    if (Array.isArray(orderResponse)) {
      return orderResponse;
    }

    if (Array.isArray((orderResponse as any)?.data)) {
      return (orderResponse as any).data;
    }

    return [];
  }, [orderResponse]);

  const filteredOrders = useMemo(() => {
    const receiverVisibleOrders = orders.filter(order => {
      if (!usesGiftOrderDetailsScreen(order)) {
        return true;
      }

      return Boolean(currentUserId && order?.deliveredTo === currentUserId);
    });

    if (!selectedDate) {
      return receiverVisibleOrders;
    }

    return receiverVisibleOrders.filter(order => {
      const orderDate = new Date(order.createdAt);
      const formattedOrderDate = `${orderDate.getFullYear()}-${String(
        orderDate.getMonth() + 1
      ).padStart(2, '0')}-${String(orderDate.getDate()).padStart(2, '0')}`;
      return formattedOrderDate === selectedDate;
    });
  }, [currentUserId, orders, selectedDate]);

  const getTimeDifference = dateString => {
    const currentDate = new Date();
    const providedDate = new Date(dateString);

    let timeDifferenceInSeconds = Math.floor(
      (currentDate.getTime() - providedDate.getTime()) / 1000
    );

    if (timeDifferenceInSeconds < 0) {
      timeDifferenceInSeconds = Math.abs(timeDifferenceInSeconds);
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
      return `${days}D`;
    } else if (timeDifferenceInSeconds < 31536000) {
      const months = Math.floor(timeDifferenceInSeconds / 2592000);
      return `${months}M`;
    } else {
      const years = Math.floor(timeDifferenceInSeconds / 31536000);
      return `${years}Y`;
    }
  };

  const handleOpenCalendar = useCallback(() => {
    setCalendarVisible(true);
  }, []);

  const handleCloseCalendar = useCallback(() => {
    setCalendarVisible(false);
  }, []);

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    setCalendarVisible(false);
  };

  const handleViewPress = order => {
    if (!order?._id) {
      return;
    }

    navigation.navigate('MomentsStackNav', {
      screen: usesGiftOrderDetailsScreen(order)
        ? 'GiftOrderDetails'
        : getOrderDetailsRouteName(order),
      params: { orderId: order._id },
    });
  };

  const getOrderParticipantLabel = order => {
    const merchant = order?.merchant;

    if (merchant && typeof merchant === 'object') {
      if (typeof merchant.userName === 'string' && merchant.userName.trim()) {
        const normalized = merchant.userName.trim().replace(/^@+/, '');
        return `@${normalized}`;
      }

      if (typeof merchant.businessName === 'string' && merchant.businessName.trim()) {
        return merchant.businessName.trim();
      }

      if (typeof merchant.name === 'string' && merchant.name.trim()) {
        return merchant.name.trim();
      }
    }

    if (typeof merchant === 'string' && merchant.trim() && !/^[a-f0-9]{24}$/i.test(merchant)) {
      const normalized = merchant.trim().replace(/^@+/, '');
      return `@${normalized}`;
    }

    return 'Someone';
  };

  const getGiftFlowNotificationContent = order => {
    const participantLabel = getOrderParticipantLabel(order);
    const isReceiver = Boolean(currentUserId && order?.deliveredTo === currentUserId);

    if (isWishOrder(order)) {
      return {
        variant: 'wish' as const,
        title: 'Wish Granted 🥳',
        subTitle: isReceiver ? `${participantLabel} granted your wish` : 'You granted a wish',
      };
    }

    return {
      variant: 'gift' as const,
      title: 'Gift Order 🎁',
      subTitle: isReceiver ? `${participantLabel} sent you a delivery` : 'You sent a delivery',
    };
  };

  const getDefaultOrderTitle = order =>
    `Order #${
      order?.orderNumber != null
        ? String(order.orderNumber).padStart(4, '0')
        : order?._id?.slice(-6) ?? '—'
    }`;

  const getDefaultOrderSubtitle = order =>
    `${order?.orderStatus ?? 'Your order has been placed'}${
      order?.items?.length
        ? ` · ${order.items.length} item${order.items.length !== 1 ? 's' : ''}`
        : ''
    }`;

  const getOrderNotificationContent = order => {
    if (usesGiftOrderDetailsScreen(order)) {
      return getGiftFlowNotificationContent(order);
    }

    if (order?.orderType === 'join2save') {
      return {
        variant: 'join2save' as const,
        title: 'Join2Save',
        subTitle: getDefaultOrderSubtitle(order),
      };
    }

    return {
      variant: 'regular' as const,
      title: getDefaultOrderTitle(order),
      subTitle: getDefaultOrderSubtitle(order),
    };
  };

  const renderItem = ({ item }) => {
    const timeAgo = getTimeDifference(item.createdAt);
    const notificationContent = getOrderNotificationContent(item);

    return (
      <OrderActivity
        title={notificationContent.title}
        subTitle={notificationContent.subTitle}
        time={timeAgo}
        variant={notificationContent.variant}
        onPress={() => handleViewPress(item)}
      />
    );
  };

  const formatDate = () => {
    if (!selectedDate) {
      return 'Today';
    }

    const date = new Date(selectedDate);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <View className="flex-1 bg-white px-4">
      <View className="flex-row justify-between items-center content-center my-3">
        <Text className="mt-2">{formatDate()}</Text>
        <TouchableOpacity
          onPress={handleOpenCalendar}
          activeOpacity={0.8}
          className="flex-row justify-between items-center content-center"
          hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
        >
          <Text className="text-[#B5B5B5]">{!selectedDate ? 'select date' : selectedDate}</Text>
          <View style={{ backgroundColor: '#389DD6', padding: 4, marginLeft: 5, borderRadius: 4 }}>
            <AntDesign name="down" color="#fff" size={6} />
          </View>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#30C04F" size="large" style={{ marginTop: 20 }} />
      ) : filteredOrders?.length === 0 ? (
        <View className="items-center justify-center py-8">
          <Text className="text-[#5d5d5d] text-16">No orders found for this date</Text>
        </View>
      ) : (
        <FlatList
          keyExtractor={item => item._id}
          data={filteredOrders}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} />
          }
        />
      )}

      <Modal
        isVisible={calendarVisible}
        onBackdropPress={handleCloseCalendar}
        onBackButtonPress={handleCloseCalendar}
        style={{ margin: 20, justifyContent: 'center' }}
        backdropOpacity={0.5}
      >
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 20 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <View />
            <Text style={{ fontSize: 16, fontWeight: '600', color: 'black' }}>Choose Date</Text>
            <TouchableOpacity
              onPress={handleCloseCalendar}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Icons.CrossIcon height={20} />
            </TouchableOpacity>
          </View>
          <Calendar
            onDayPress={handleDayPress}
            markedDates={
              selectedDate
                ? {
                    [selectedDate]: {
                      selected: true,
                      selectedColor: '#389DD6',
                      selectedTextColor: '#fff',
                    },
                  }
                : undefined
            }
          />
        </View>
      </Modal>
    </View>
  );
};
