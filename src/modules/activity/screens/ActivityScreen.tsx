import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';

import CommonActivity from '../components/CommonActivity';
import MultipleUsersActivity from '../components/MultipleUsersActivity';
import PaymentReceivedActivity from '../components/PaymentReceivedActivity';
import SharedMomentActivity from '../components/SharedMomentActivity';
import { useInfiniteQuery } from 'react-query';
import Api from '../../../services/Api';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { selectNotification } from '../../../store/notification/notificationSlice';
import { selectUser } from '../../../store/userDataSlice';
import colors from '../../../theme/colors';
import socketService from '../../../services/Socket';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import FriendTreeActivity from '../components/FriendTreeActivity';
import LiveUsersList from '../components/LiveUsersList';
import { sW } from '../../../utils/helpers';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar } from 'react-native-calendars';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { setChannelName, setStreamRole, setStreamToken } from '../../../store/golive';
import Toast from 'react-native-toast-message';
import JoinLiveModal from '../../moments/components/JoinLiveModal';


const ActivityScreen = () => {
  const TABS = ['Social', 'Orders'];

  const { user } = useSelector(userSelector);
  const { channelName } = useSelector((state: any) => state.goLive);
  const tokenSelector = useSelector(tokensSelector);
  const [selectedTab, setSelectedTab] = useState(TABS[0]);
  const [isJoinLiveModal, setIsJoinLiveModal] = useState(false);
  const [liveStreamData, setLiveStreamData] = useState([]);
  const [livePage, setLivePage] = useState(1);
  const [isFetchingLive, setIsFetchingLive] = useState(false);
  const [liveHasNextPage, setLiveHasNextPage] = useState(true);
  const navigation: any = useNavigation();
  const userData = useSelector(selectUser);
  const { streamRole } = useSelector((state: any) => state.goLive);

  const isFocused = useIsFocused();
  const dispatch = useDispatch();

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

  const fetchNotifications = async ({ pageParam = 1 }) => {
    const result = await Api.fetchNotifications(pageParam);
    console.log('result', result);
    return result;
  };

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useInfiniteQuery('notifications', fetchNotifications, {
      getNextPageParam: lastPage => lastPage.nextPage ?? false,
    });

  const renderFooter = () => (isFetchingNextPage ? <ActivityIndicator /> : null);

  const isMe = id => id === user?._id;
  const navigateToUserProfile = item => {
    const isCurrentUser = isMe(item ?? '');
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(item));
    }
    navigation.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  };

  const handlePress = (notification: any, treeId?: any) => {
    dispatch(selectNotification(notification));
    if (treeId) {
      navigation.navigate('AcceptReferenceStack', {
        screen: 'ConfirmReference',
        params: { treeId, notification },
      });
    } else if (notification.title === 'Reference check') {
      //TODO UNCOMMENT
      navigation.navigate('AcceptReferenceStack');
    }
  };

  const handleFriendTreePress = item => {
    const userIdToNavigate = isMe(item.sender._id) ? item.receiver._id : item.sender._id;
    navigateToUserProfile({ _id: userIdToNavigate });
  };

  useEffect(() => {
   
      socketService.emit('getNotificationsCount', { userId: user?._id });
      refetch();
   
  }, []);

  

 

  useEffect(() => {
    // Only fetch initial data when component mounts or comes into focus
    if (isFocused) {
      // Reset state when refocusing
      setLiveStreamData([]);
      setLivePage(1);
      setLiveHasNextPage(true);
      setIsFetchingLive(false);
      
      // Initial fetch
      socketService.emit('get-live-streams', {userId: user?._id, page: 1, limit: 10});
      
      // Set up event listener
      socketService.on('get-live-streams', handleLiveStreams);
    }
    
    // Clean up function
    return () => {
      socketService.removeListener('get-live-streams', handleLiveStreams);
    };
  }, [isFocused, user?._id]);
  
  const handleLiveStreams = useCallback((data) => {
    console.log(data, 'handleLive')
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
  const isViewerLive = async (channelName, streamToken = null, role = 'subscriber') => {
    if (!channelName) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Invalid channel information',
      });
      return;
    }
    
    console.log('Connecting to channel:', channelName);
    
    // Update redux state
    if (streamToken) dispatch(setStreamToken(streamToken));
    dispatch(setChannelName(channelName));
    dispatch(setStreamRole(role));
    
    const data = {
      channelName,
      role: role,
      userId:user?._id
    };

    const response = await Api.agoraToken(data)
    console.log(response, 'AGoraResponse')
    navigation.navigate('SellLiveScreen', {
      isViewer: true,  
      tokenOfAgora: response?.data?.token
     });
    
    // Emit socket event to get token
  };

  const handleLoadMoreLives = useCallback(() => {
    if (!isFetchingLive && liveHasNextPage) {
      setIsFetchingLive(true);
      socketService.emit('get-live-streams', {userId: user?._id, page: livePage, limit: 10});
    }
  }, [isFetchingLive, liveHasNextPage, livePage, user?._id]);
  
  // Fix 4: Remove the problematic useEffect that was causing issues
  // Delete or comment out this useEffect:
  
  
  
 
  
  return (
    <View className="flex-1 bg-white px-6">
      <Text />
      <Header
        showBackIcon
        isBackText
        centerComponent={
          <Text className="text-black text-30 font-bold mr-12 align-center">Activity</Text>
        }
      />
      <Text />
      <View className="flex-row items-center content-center" style={{ width: sW, marginLeft: -24 }}>
        {TABS.map(el => {
          const isSelected = selectedTab === el;
          return (
            <TouchableOpacity
              onPress={() => {
                setSelectedTab(el);
              }}
              style={{
                width: '50%',
                padding: 10,
                justifyContent: 'center',
                alignContent: 'center',
                alignItems: 'center',
                borderBottomWidth: 1,
                borderColor: isSelected ? '#000' : '#999',
              }}>
              <Text
                style={{
                  color: isSelected ? '#000' : '#999',
                }}>
                {el}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {selectedTab === TABS[0] ? (
        <>
          <LiveUsersList
  onpress={isViewerLive}
  data={liveStreamData}
  onEndReached={handleLoadMoreLives}
  isFetching={isFetchingLive}
/>
          {!data?.pages[0]?.data?.length ? (
            <View
              style={{
                flex: 1,
                backgroundColor: 'white',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: 0.9,
              }}>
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
          ) : (
            <FlatList
              showsVerticalScrollIndicator={false}
              data={data.pages.flatMap(page => page.data)}
              keyExtractor={n => n._id}
              refreshControl={<RefreshControl onRefresh={() => refetch()} refreshing={isLoading} />}
              renderItem={({ item }) => {
                // console.log('🚀 ~ ActivityScreen ~ item:', item);
                return item.type === 'Met' ? (
                  <SharedMomentActivity
                    avatars={{
                      user1: getImageLink(item?.met?.users[0]?.user?.photo?.mediaId),
                      user2: getImageLink(item?.met?.users[1]?.user?.photo?.mediaId),
                    }}
                    onPress={() =>
                      navigation.navigate('SlideVideoView', {
                        videoDetails: item,
                        notification: true,
                      })
                    }
                    momentThumbnail={
                      item.post?.mediaType === 'image'
                        ? getImageLink(item.post?.media[0]?.mediaId)
                        : ''
                    }
                    title={item.title}
                    subTitle={item.body}
                    time={getTimeDifference(item.createdAt)}
                    onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                    onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
                  />
                ) : item.type === 'Reference-Check' ? (
                  <MultipleUsersActivity
                    title={item.title}
                    lastUserUsername=""
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                    user2Photo={getImageLink(userData?.photo?.mediaId)}
                    onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                    onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                    momentThumbnail={
                      item?.post?.mediaType?.includes('image')
                        ? getImageLink(item?.post?.media?.[0]?.mediaId)
                        : ''
                    }
                    onPress={() => handlePress(item)}
                  />
                ) : item.type === 'Invite' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Shared' ? (
                  <CommonActivity
                    time={getTimeDifference(item.createdAt)}
                    title={item.title}
                    subTitle={item.body}
                    onPress={() =>
                      navigation.navigate('SlideVideoView', {
                        videoDetails: item,
                        notification: true,
                      })
                    }
                    postThumbnail={
                      item?.post?.mediaType?.includes('image')
                        ? getImageLink(item?.post?.media?.[0]?.mediaId)
                        : ''
                    }
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Post-Downloaded' ? (
                  <CommonActivity
                    time={getTimeDifference(item.createdAt)}
                    title={item.title}
                    subTitle={item.body}
                    onPress={() =>
                      navigation.navigate('SlideVideoView', {
                        videoDetails: item,
                        notification: true,
                      })
                    }
                    postThumbnail={
                      item?.post?.mediaType?.includes('image')
                        ? getImageLink(item?.post?.media[0]?.mediaId)
                        : ''
                    }
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Comment-Post' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    onPress={() =>
                      navigation.navigate('SlideVideoView', {
                        videoDetails: item,
                        notification: true,
                      })
                    }
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Plastic-Deposit' ||
                  item.type === 'Verification' ||
                  item.type === 'Like-Post' ||
                  item.type === 'Amount-Withdrawn' ||
                  item.type === 'Reward_CP' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Like-Met' ? (
                  <MultipleUsersActivity
                    onPress={() => navigation.navigate('SlideVideoView', { videoDetails: item })}
                    time={getTimeDifference(item.createdAt)}
                    user1Photo={getImageLink(item?.met?.users[0]?.user?.photo?.mediaId)}
                    user2Photo={getImageLink(item?.met?.users[1]?.user?.photo?.mediaId)}
                    onPressAvatar1={() => navigateToUserProfile(item?.met?.users[0]?.user?._id)}
                    onPressAvatar2={() => navigateToUserProfile(item?.met?.users[1]?.user?._id)}
                    title={item.title}
                    lastUserUsername=""
                    subTitle={item.body}
                    momentThumbnail={
                      item?.post?.mediaType?.includes('image')
                        ? getImageLink(item?.post?.media?.[0]?.mediaId)
                        : ''
                    }
                  />
                ) : item.type === 'Friend-Seed' ? (
                  <FriendTreeActivity
                    title={item.title}
                    lastUserUsername=""
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                    user2Photo={getImageLink(userData?.photo?.mediaId)}
                    onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                    onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                    extraContainerClass="bg-[#f0f0f0]"
                    tree
                    onPress={() => handleFriendTreePress(item)}
                  />
                ) : item.type === 'Reference-Accepted' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.receiver?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.receiver?._id)}
                    onPress={() => navigateToUserProfile(item?.receiver?._id)}
                  />
                ) : item.type === 'Followed' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                    onPress={() => navigateToUserProfile(item?.sender?._id)}
                  />
                ) : item.type === 'Boost-Like' ? (
                  <MultipleUsersActivity
                    title={item.title}
                    lastUserUsername=""
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                    user2Photo={getImageLink(userData?.photo?.mediaId)}
                    onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                    onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                    momentThumbnail={
                      item?.post?.mediaType?.includes('image')
                        ? getImageLink(item?.post?.media?.[0]?.mediaId)
                        : ''
                    }
                    onPress={() =>
                      navigation.navigate('SlideVideoView', {
                        videoDetails: item,
                        notification: true,
                      })
                    }
                  />
                ) : item.type === 'Friend-Tree' ? (
                  <FriendTreeActivity
                    title={item.title}
                    lastUserUsername=""
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    user1Photo={getImageLink(item?.sender?.photo?.mediaId)}
                    user2Photo={getImageLink(userData?.photo?.mediaId)}
                    onPressAvatar1={() => navigateToUserProfile(item?.sender?._id)}
                    onPressAvatar2={() => navigateToUserProfile(userData?._id)}
                    extraContainerClass="bg-[#ddfbe9]"
                    tree
                    onPress={() => handlePress(item, item?._id)}
                  />
                ) : item.type === 'New-Restaurant' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.restaurant?.coverImage?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() =>
                      navigation.navigate('RestaurentDetail', { item: item.restaurant })
                    }
                    onPress={() =>
                      navigation.navigate('RestaurentDetail', { item: item.restaurant })
                    }
                  />
                ) : item.type === 'New-Livestream' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                    onPress={() => isViewerLive(item?.liveStream.channelName)}
                  />
                ) : item.type === 'Share-Stream' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                    onPress={() => isViewerLive(item?.liveStream.channelName)}
                  />
                ) : item.type === 'Request-For-Cohost' ? (
                  <CommonActivity
                    title={item.title}
                    time={getTimeDifference(item.createdAt)}
                    subTitle={item.body}
                    avatars={{
                      user1: getImageLink(item?.sender?.photo?.mediaId),
                      user2: 'https://i.pravatar.cc/150?img=36',
                    }}
                    onPressAvatar={() => navigateToUserProfile(item?.sender?._id)}
                    onPress={() => {
                      dispatch(setStreamRole(item));
                      dispatch(setChannelName(item?.liveStream.channelName));
                      setIsJoinLiveModal(true);
                    }}
                  />
                ) : null;
              }}
              onEndReached={() => {
                if (hasNextPage) {
                  fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.65}
              ListFooterComponent={renderFooter}
            />
          )}
        </>
      ) : (
        <Orders />
      )}
      <JoinLiveModal
        visible={isJoinLiveModal}
        onClose={() => setIsJoinLiveModal(false)}
        modalHeading="Join Live"
        image1={getImageLink(streamRole?.sender?.photo?.mediaId)}
        image2={getImageLink(streamRole?.receiver?.photo?.mediaId)}
        modalText={`@${streamRole?.body}`}
        modalText2="Your followers will be notified that you are going live"
        buttonText="Reject"
        buttonText1="Accept"
        // singleButton={true}
        onPressButton={() => setIsJoinLiveModal(false)}
        onPressButton1={() => {
          setIsJoinLiveModal(false);
          isViewerLive(channelName, 'publisher');
        }}
      />
    </View>
  );
};

export default ActivityScreen;

const Orders = () => {
  const navigation: any = useNavigation();
  const [selectedDate, setSelectedDate] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredOrders, setFilteredOrders] = useState([]);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['45%', '50%'], []);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      filterOrdersByDate(selectedDate);
    } else {
      setFilteredOrders(orders);
    }
  }, [selectedDate, orders]);

  useEffect(() => {
    if (selectedDate) {
      filterOrdersByDate(selectedDate);
    } else {
      setFilteredOrders(orders);
    }
  }, [selectedDate, orders]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const fetchPastOrders = async () => {
        try {
          const response = await fetch(Api.baseUrl + 'user/orders', {
            method: 'GET',
            headers: {
              ...Api._getAuthorization(),
            },
          });
          
          const data = await response.json();
          return data.data; // Assuming the orders are in data.data array
        } catch (error) {
          console.error('Error fetching past orders:', error);
          throw error;
        }
      };
      
      const data = await fetchPastOrders();
      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOrdersByDate = (date) => {
    const filtered = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      const formattedOrderDate = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}-${String(orderDate.getDate()).padStart(2, '0')}`;
      return formattedOrderDate === date;
    });
    setFilteredOrders(filtered);
  };

  const getTimeDifference = (dateString) => {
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

  const handleOpenBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const handleCloseBottomSheet = useCallback(() => {
    bottomSheetModalRef.current?.dismiss();
  }, []);

  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    handleCloseBottomSheet();
  };

  const handleViewPress = (orderId) => {
    console.log(orderId, 'orderId')
    navigation.navigate('MomentsStackNav', {
      screen: 'OrderDetails',
      params: { orderId },
    });
  };

  const getOrderIcon = (orderType) => {
    switch (orderType) {
      case 'Gift Order':
        return (
          <View className="bg-[#333333] rounded-full w-10 h-10 justify-center items-center content-center">
            <Icons.GiftIcon color="#FFFFFF" size={20} />
          </View>
        );
      case 'Wish Granted':
        return (
          <View className="bg-[#FFC107] rounded-full w-10 h-10 justify-center items-center content-center">
            <Icons.StarIcon color="#FFFFFF" size={20} />
          </View>
        );
      case 'Join2Save':
        return (
          <View className="bg-[#9C27B0] rounded-full w-10 h-10 justify-center items-center content-center">
            <Text className="text-white text-28 font-bold">J</Text>
          </View>
        );
      default:
        return (
          <View className="bg-[#30C04F] rounded-full w-10 h-10 justify-center items-center content-center">
            <Text className="text-white text-28 font-bold">D</Text>
          </View>
        );
    }
  };

  const getOrderTypeFromStatus = (order) => {
    // Determine order type based on the data
    // This is an example - modify according to your actual data structure
    if (order.items && order.items.some(item => item.isGift)) {
      return 'Gift Order';
    } else if (order.orderStatus === 'Wish Granted') {
      return 'Wish Granted';
    } else if (order.orderType === 'join2save') {
      return 'Join2Save';
    } else {
      return 'Regular Order';
    }
  };

  const renderItem = ({ item }) => {
    const orderType = getOrderTypeFromStatus(item);
    const timeAgo = getTimeDifference(item.createdAt);
    
    return (
      <View className="flex-row justify-between items-center content-center py-2 my-3">
        <View className="flex-row items-center content-center">
          {getOrderIcon(orderType)}
          <View className="ml-2">
            <Text className="text-[#5d5d5d] text-20 font-semibold">
              {orderType === 'Gift Order' ? 'Gift Order 🎁' : 
               orderType === 'Wish Granted' ? 'Wish Granted ⭐' : 
               orderType === 'Join2Save' ? 'Join2Save' : null
              //  `Order #${item.orderNumber.toString().padStart(4, '0')}`
  }                        
            </Text>
            <Text className="text-[#5d5d5d] text-10">
              Your order has been placed
              <Text className="text-[#FD0000]"> {timeAgo}</Text>
            </Text>
          </View>
        </View>

        <View>
          <TouchableOpacity 
            onPress={() => handleViewPress(item._id)} 
            className="bg-[#30C04F] px-6 py-2 rounded"
          >
            <Text className="text-white">View</Text>
          </TouchableOpacity>
        </View>
      </View>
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
      year: 'numeric'
    });
  };

  return (
    <BottomSheetModalProvider>
      <View>
        <View className="flex-row justify-between items-center content-center my-3">
          <Text className="mt-2">{formatDate()}</Text>
          <View className="flex-row justify-between items-center content-center">
            <Text className="text-[#B5B5B5]">{!selectedDate ? 'select date' : selectedDate}</Text>
            <TouchableOpacity
              onPress={handleOpenBottomSheet}
              style={{ backgroundColor: '#389DD6', padding: 4, marginLeft: 5, borderRadius: 4 }}>
              <AntDesign name="down" color={'#fff'} size={6} />
            </TouchableOpacity>
          </View>
        </View>
        
        {loading ? (
          <ActivityIndicator color="#30C04F" size="large" style={{ marginTop: 20 }} />
        ) : filteredOrders?.length === 0 ? (
          <View className="items-center justify-center py-8">
            <Text className="text-[#5d5d5d] text-16">No orders found for this date</Text>
          </View>
        ) : (
          <FlatList
            keyExtractor={(item) => item._id}
            data={filteredOrders}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
            }
          />
        )}
        
        <BottomSheetModal
          ref={bottomSheetModalRef}
          snapPoints={snapPoints}
          handleIndicatorStyle={{ display: 'none' }}
          backgroundStyle={{ backgroundColor: '#fff', marginHorizontal: 8, borderRadius: 12 }}>
          <View style={{ paddingHorizontal: 20 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <View />
              <Text style={{ fontSize: 10, fontWeight: '600', color: 'black' }}>Choose Date</Text>
              <TouchableOpacity onPress={handleCloseBottomSheet}>
                <Icons.CrossIcon height={20} />
              </TouchableOpacity>
            </View>
            <Calendar
              onDayPress={handleDayPress}
              markedDates={{
                [selectedDate]: {
                  selected: true,
                  disableTouchEvent: true,
                  selectedDotColor: 'orange',
                },
              }}
            />
          </View>
        </BottomSheetModal>
      </View>
    </BottomSheetModalProvider>
  );
};
