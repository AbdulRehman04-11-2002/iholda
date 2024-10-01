import {
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import LiveRequest from '../components/LiveRequestModal';
import { ViewRanking } from '../components/ViewRanking';
import { ShareLive } from '../components/ShareLive';
import GoliveModal from '../components/GoliveModal';
import { useRoute } from '@react-navigation/native';
// Import components for obtaining Android device permissions
import { PermissionsAndroid, Platform } from 'react-native';
// Import Agora SDK
import {
  ClientRoleType,
  createAgoraRtcEngine,
  IRtcEngine,
  ChannelProfileType,
  AudienceLatencyLevelType,
  RtcSurfaceView,
} from 'react-native-agora';
import { appId, SPACING, uid } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import SwipeButton from '../../../components/SwipeButton';
import { BrowseItems } from '../components/BrowseItems';
import { ProductDetailsModal } from '../components/ProductDetailsModal/ProductDetailsModal';
import SendFruit from '../components/SendFruit';
import { CommentsBubble, ShopIcon } from '../../../../assets';
import Share from '../../../../assets/svg/Share.svg';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';
import Mic from '../../../../assets/svg/Mic.svg';
import Inventory from '../../../../assets/svg/Inventory.svg';
import Sales from '../../../../assets/svg/Sales.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import SendIcon from '../../../../assets/svg/sendIcon.svg';
import HostModal from '../components/HostModal';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import socketService from '../../../services/Socket';
import Api from '../../../services/Api';
import { setClearSendRequestList, setStreamToken } from '../../../store/golive';
import { DoubleTap } from '@makakwastaken/react-native-double-tap';
import { getImageLink } from '../helpers/imageHelpers';
import PlusSvg from '../../../../assets/svg/WhiteBgPlus.svg';
import Crown from '../../../../assets/svg/crown.svg';
import CowriesSmall from '../../../../assets/svg/CowriesSmall.svg';
import Union from '../../../../assets/svg/Union.svg';
import CommentsActivity from '../components/CommentsActivity';
import GiftActivity from '../components/GiftActivity';
import { SellBrowseModal } from '../components/SellBrowseModal';
import { useQuery } from 'react-query';

let joinLiveUsers = [
  {
    id: '1',
    image: require('../../../../assets/images/user-join.png'),
    color: '#A9678A',
  },
  {
    id: '2',
    image: require('../../../../assets/images/user-join.png'),
    color: '#0584FA',
  },
  {
    id: '3',
    image: require('../../../../assets/images/user-join.png'),
    color: '#FFFFFF',
  },
];
const SellLiveScreen = ({ navigation, route }: any) => {
  const { params }: any = useRoute();
  const foodeItem = route?.params?.foodeItem;
  const menuID = route?.params?.menuID;
  const { data } = useQuery('restaurantMenu', () => Api.getRestaurantMenu(menuID));
  const menus = data?.data?.cartpoMenus || [];
  let skip = useRef(false);
  console.log('🚀 ~ LiveScreen ~ foodeItem:', foodeItem);
  const [isVisibleLiveRequest, setIsVisibleLiveRequest] = React.useState(false);
  const [isViewRanking, setIsViewRanking] = React.useState(false);
  const [isFoodProductModal, setIsFoodProductModal] = React.useState(false);
  const [isLiveShare, setIsLiveShare] = React.useState(false);
  const [isGoLiveModal, setIsGoLiveModal] = React.useState(false);
  const [browseItemsModalVisible, setBrowseItemsModalVisible] = useState(false);
  const [isBrowseModal, setIsBrowseModal] = useState(false);
  const [ProductDetailsModalVisible, setProductDetailsModalVisible] = useState(false);

  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);

  // const { isViewer }: any = params || {};
  const isSeller = true; //route params
  const [isViewer, setIsViewer] = useState(params?.isViewer);
  //agora states
  const agoraEngineRef = useRef<IRtcEngine>(); // IRtcEngine instance
  const [isJoined, setIsJoined] = useState(false); // Whether the local user has joined the channel
  const [remoteUid, setRemoteUid] = useState(0); // Remote user UID
  const [remoteUids, setRemoteUids] = useState<any>([]); // Remote user UID
  const [selectedRemoteUser, setSelectedRemoteUser] = useState<any>();
  const [message, setMessage] = useState(''); // User prompt message
  const [inputFocus, setInputFocus] = useState(false);
  const [commentReply, setCommentReply] = useState<any>();
  const [handleInput, setHandleInput] = useState<any>();
  const [showAll, setShowAll] = useState(false);
  const [ShowSwipeBtn, setShowSwipeBtn] = useState(!!isSeller);
  const inputRef = useRef<any>(null);
  const [isBackground, setIsBackground] = useState<any>('');
  const [myAllActivityData, setMyAllActivityData] = useState<any>([]);
  const [activityData, setActivityData] = useState<any>([]);
  const [cowriesCount, setCowriesCount] = useState<any>('');
  const [likeCount, setLikeCount] = useState<any>('');
  const [dataForCohost, setDataFOrCohost] = useState<any>([]);
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<string>('');
  console.log('🚀 ~ LiveScreen ~ isBackground:', isBackground);
  const { channelName, streamToken } = useSelector((state: any) => state.goLive);
  const { user }: any = useSelector(userSelector);
  const dispatch = useDispatch();
  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;
  const [followed, setFollowed] = useState<boolean>(false);
  const [allMenus, setAllMenus] = useState([]);
  const [hightlightMenu, setHightlightMenu] = useState([]);
  const [cowriesData, setCowriesData] = useState<any>(null);
  const [hostId, setHostId] = useState<any>(null);
  console.log('🚀 ~ SellLiveScreen ~ hightlightMenu:', hightlightMenu);

  // Initialize the engine when starting the App
  useEffect(() => {
    // if(!isJoined){
    setupVideoSDKEngineAndJoin();
    // }else{
    //    setTimeout(() => {
    //       join();
    //     }, 3000);
    // }
    return () => {
      agoraEngineRef.current?.leaveChannel();
      agoraEngineRef.current?.removeAllListeners();
      agoraEngineRef.current?.unregisterEventHandler({
        onJoinChannelSuccess: () => {}, // Or provide your custom logic
        onUserJoined: () => {},
        onUserOffline: () => {},
        // ... other event handlers you want to unregister
      });
    };
  }, [isJoined]);

  const setupVideoSDKEngineAndJoin = async (token?: any) => {
    await setupVideoSDKEngine(token);
    setTimeout(() => {
      setupVideoSDKEngine(token);
    }, 10000);
  };

  const setupVideoSDKEngine = async (token?: any) => {
    try {
      // Create RtcEngine after checking and obtaining device permissions
      if (Platform.OS === 'android') {
        await getPermission();
      }
      agoraEngineRef.current = createAgoraRtcEngine();
      const agoraEngine = agoraEngineRef.current;

      //enable video
      agoraEngine.enableVideo();
      agoraEngineRef.current?.startPreview();

      // Register event callbacks
      agoraEngine.registerEventHandler({
        onJoinChannelSuccess: () => {
          showMessage('Successfully joined the channel: ' + channelName);
          setIsJoined(true);
        },
        onUserJoined: async (_connection, Uid) => {
          showMessage('Remote user ' + Uid + ' has joined');
          handleUserJoin(Uid);
        },
        onUserOffline: (_connection, Uid) => {
          showMessage('Remote user ' + Uid + ' has left the channel');
          setRemoteUids(0);
        },
      });
      // Initialize the engine
      const agoraEngineRes = agoraEngine.initialize({
        appId: appId,
      });

      join(token);

      return;
    } catch (e) {
      console.log(e);
    }
  };

  const handleUserJoin = (uid: any) => {
    const joinedUser = agoraEngineRef.current?.getUserInfoByUid(uid);
    // Proceed only if `joinedUser` is valid and the user's ID is not the same as the current user's ID
    if (joinedUser && user?._id !== joinedUser?.userAccount) {
      // Check if the joined user's UID is already in `remoteUids`
      setRemoteUids((prev: any) => {
        // If `joinedUser.userAccount` already exists in `remoteUids`, return the previous state
        if (!prev) return;
        const isAlreadyAdded = prev?.some((uid: any) => uid.userAccount === joinedUser.userAccount);
        if (isAlreadyAdded) {
          return prev;
        }

        // Otherwise, add the new joined user
        return [...prev, joinedUser];
      });

      // If no remote user is selected, set `selectedRemoteUser` to the joined user
      if (!selectedRemoteUser && isViewer && !skip.current) {
        console.log('🚀🚀🚀 ~ onUserJoined: ~ joinedUser:', joinedUser, skip);
        setSelectedRemoteUser(joinedUser);
      }
    }
  };

  // Define the join method called after clicking the join channel button
  const join = async (token?: any) => {
    // if (isJoined) {
    //   return;
    // }
    try {
      // Set the channel profile type to live broadcasting after joining the channel
      agoraEngineRef.current?.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);
      const res = agoraEngineRef.current?.joinChannelWithUserAccount(
        token || streamToken,
        channelName,
        user?._id,
        {
          // Set the user role to broadcaster
          clientRoleType: isViewer
            ? ClientRoleType.ClientRoleAudience
            : ClientRoleType.ClientRoleBroadcaster,
          // audienceLatencyLevel: AudienceLatencyLevelType.AudienceLatencyLevelUltraLowLatency,
        }
      );
      console.log('🚀 ~ join ~ res:', res);
    } catch (e) {
      console.log(e);
    }
  };
  // Define the leave method called after clicking the leave channel button
  const leave = async () => {
    try {
      if (isViewer) {
        agoraEngineRef.current?.leaveChannel();
        const response: any = await Api.leaveStram({ channelName });
        console.log('🚀 ~ endStream ~ response1:', response);
        if (response?.statusCode === 200) {
          navigation.goBack();
        }
      } else if (isSeller && !isViewer) {
        agoraEngineRef.current?.leaveChannel();
        const response: any = await Api.leaveStram({ channelName });
        console.log('🚀 ~ endStream ~ response2:', response);
        if (response?.statusCode === 200) {
          const data: any = [];
          dispatch(setClearSendRequestList(data));
          setRemoteUids(0);
          setIsJoined(false);
          showMessage('Left the channel');
          navigation.goBack();
        } else {
          agoraEngineRef.current?.leaveChannel();
          const response: any = await Api.leaveStram({ channelName });
          console.log('🚀 ~ endStream ~ response3:', response);
          if (response?.statusCode === 200) {
            navigation.goBack();
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  // Display message
  function showMessage(msg: string) {
    setMessage(msg);
  }

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setInputFocus(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setInputFocus(false);
    });

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleDone = () => {
    Keyboard.dismiss();
    // Save the value to the state or perform any other actions needed
    console.log('Text input value:');
  };

  const commentsReply = (reply: any) => {
    console.log('🚀 ~ commentsReply ~ reply:', reply);
    setCommentReply(reply);
    setInputFocus(true); // Ensure input is focused when replying
    inputRef.current?.focus();
  };

  const removeUserGuest = (id: string) => {
    console.log('🚀 ~ removeUserGuest ~ id:', id);
    joinLiveUsers = joinLiveUsers.filter(item => item?.id !== id);
    console.log('🚀 ~ removeUserGuest ~ joinLiveUsers:', joinLiveUsers);
    setRemoveGuest(false);
  };

  const displayAllMenu = () => {
    socketService.emit('display-menu', { channel: channelName });
  };

  useEffect(() => {
    displayAllMenu();
  }, []);

  const handleUserToken = async (data: any) => {
    console.log('🚀 ~ handleUserToken ~ data:', isViewer, user?._id);
    const payload = {
      channelName,
      role: 'publisher',
    };
    const response: any = await Api.agoraToken(payload);
    setIsJoined(false);
    setIsViewer(false);
    setSelectedRemoteUser(null);
    agoraEngineRef.current?.leaveChannel();
    agoraEngineRef.current?.removeAllListeners();
    agoraEngineRef.current?.unregisterEventHandler({
      onJoinChannelSuccess: () => {}, // Or provide your custom logic
      onUserJoined: () => {},
      onUserOffline: () => {},
      // ... other event handlers you want to unregister
    });
    skip.current = true;
    dispatch(setStreamToken(response?.data?.token));
    setupVideoSDKEngineAndJoin(response?.data?.token);
    console.log('🚀 ~ handleUserToken ~ response:', response);
    //
  };

  const handleEndStream = () => {
    agoraEngineRef.current?.leaveChannel();
    navigation.goBack();
  };
  useEffect(() => {
    if (isViewer) {
      socketService.on(`generate-streamToken-${user?._id}`, handleUserToken);
    }
    socketService.on(`endstreamIO-${channelName}`, handleEndStream);
  }, []);

  const handleMyNewComments = (newComment: string) => {
    // console.log('🚀 ~ handleMyNewComments ~ newComment:', newComment);
    setMyAllActivityData((prev: any) => [...prev, newComment]);
  };

  const handleActivities = (activity: any) => {
    // console.log('🚀 ~ handleActivities ~ activity:', activity);
    setActivityData(activity);
  };

  const handleNewLikes = (newLikes: any) => {
    // console.log('🚀 ~ handleNewLikes ~ newLikes:', newLikes);
    setLikeCount(newLikes?.likeCount);
    setMyAllActivityData((prev: any) => [...prev, newLikes]);
  };

  const handleNewCowriesStream = (cowries: any) => {
    // console.log('🚀 ~ handleCowriesStream ~ cowries:', cowries);
    setCowriesCount(cowries?.cowriesCount);
    setMyAllActivityData((prev: any) => [...prev, cowries]);
    // console.log('🚀 ~ handleNewCowriesStream ~ cowries?.cowriesCount:', cowries?.cowriesCount);
  };

  const handleInviteCohost = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };

  const handleRequest = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };

  const getAllMenu = (data: any) => {
    setAllMenus(data?.menu.cartpoMenus);
  };

  const removeMenu = (id: string) => {
    const menuData = {
      channel: channelName,
      menuId: id,
    };
    socketService.emit(`remove-menu`, menuData);
  };

  const highlightMenu = (id: string) => {
    console.log('🚀 ~ highlightMenu ~ id:', id);
    const menuData = {
      channel: channelName,
      menuId: id,
    };
    socketService.emit(`highlight-menu`, menuData);
  };

  const listenRemoveMenu = (data: any) => {
    console.log('🚀 ~ listenRemoveMenu ~ data:', data);
    setAllMenus(data?.menu.cartpoMenus);
  };

  const listenAddMenu = (data: any) => {
    console.log('🚀 ~ listenAddMenu ~ data:', data);
    setAllMenus(data?.menu.cartpoMenus);
  };
  const listenHighlightMenu = (data: any) => {
    console.log('🚀 ~ listenHighlightMenu ~ data:', data);
    setHightlightMenu(data);
  };

  const handleJoinStream = (data: any) => {
    console.log('🚀 ~ handleJoinStream ~ data:', data, data?.users);
    setDataFOrCohost(data);
    let cowriesMap = {};

    if (data?.host?._id && data?.activities?.cowriesCount !== undefined) {
      cowriesMap[data.host._id] = data.activities.cowriesCount; // Add host's ID and cowries count
    }
    const cohosts = data?.cohost || []; // Handle case where cohost array is empty
    cohosts.forEach((cohost: any) => {
      if (cohost?._id && cohost?.cowriesCount !== undefined) {
        cowriesMap[cohost._id] = cohost.cowriesCount; // Add cohost's ID and cowries count
      } else if (cohost?._id) {
        cowriesMap[cohost._id] = 0; // If cowries count is not available, set to 0
      }
    });
    console.log('Cowries count mapping:', cowriesMap);
    setHostId(data?.host?._id);
    setCowriesData(cowriesMap);
  };

  const handleLeaveStream = (data: any) => {
    console.log('🚀 ~ handleLeaveStream ~ data:', data, isViewer);
    setDataFOrCohost(data);
  };

  const handleCowriesStream = (gift: any) => {
    const socketData = {
      userId: user?._id,
      channel: channelName,
      gift,
      hostId: hostId,
    };
    console.log('🚀 ~ handleCowriesStream ~ socketData:', socketData);
    socketService.emit('cowries-stream', socketData);
  };

  useEffect(() => {
    // console.log('this useEffect is run');
    socketService.on(`join-stream-${channelName}`, handleJoinStream);
    socketService.on(`leave-stream-${channelName}`, handleLeaveStream);
    socketService.on(`get-comment-${channelName}`, handleMyNewComments);
    socketService.on(`get-activities-${channelName}`, handleActivities);
    socketService.on(`like-stream-${channelName}`, handleNewLikes);
    socketService.on(`cowries-stream-${channelName}`, handleNewCowriesStream);
    socketService.on(`invite-for-cohost-${user?._id}`, handleInviteCohost);
    socketService.on(`request-for-cohost-${user?._id}`, handleRequest);
    socketService.on(`display-menu-${channelName}`, getAllMenu);
    socketService.on(`remove-menu-${channelName}`, listenRemoveMenu);
    socketService.on(`add-menu-${channelName}`, listenAddMenu);
    socketService.on(`highlight-menu-${channelName}`, listenHighlightMenu);

    return () => {
      socketService.removeListener(`join-stream-${channelName}`, handleJoinStream);
      socketService.removeListener(`leave-stream-${channelName}`, handleLeaveStream);
      // socketService.removeListener(`join-stream-${channelName}`, handleRequest);
      socketService.removeListener(`get-comment-${channelName}`, handleMyNewComments);
      socketService.removeListener(`like-stream-${channelName}`, handleNewLikes);
      socketService.removeListener(`cowries-stream-${channelName}`, handleNewCowriesStream);
      socketService.removeListener(`get-activities-${channelName}`, handleActivities);
      socketService.removeListener(`-cohost-${user?._id}`, handleInviteCohost);
      socketService.removeListener(`request-for-cohost-${user?._id}`, handleRequest);
      socketService.removeListener(`display-menu-${channelName}`, getAllMenu);
      socketService.removeListener(`remove-menu-${channelName}`, listenAddMenu);
      socketService.removeListener(`highlight-menu-${channelName}`, listenHighlightMenu);
    };
  }, []);
  const handleLike = () => {
    const likeData = {
      userId: user?._id,
      channel: channelName,
    };
    // console.log('🚀 ~ handleLike ~ likeData:', likeData);
    socketService.emit('like-stream', likeData);
    socketService.emit('get-activities', { channel: channelName });

    setIsLiked(true);
    Animated.sequence([
      Animated.timing(likeAnimation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(likeAnimation, {
        toValue: 0,
        duration: 200,
        delay: 500,
        useNativeDriver: true,
      }),
    ]).start(() => setIsLiked(false));
  };

  const handleComments = () => {
    // console.log('this function is run');
    const socketData = {
      userId: user?._id,
      channel: channelName,
      text: handleInput,
    };
    // console.log('🚀 ~ handleComments ~ socketData:', socketData);
    socketService.emit('send-comment', socketData);
    socketService.emit('get-activities', { channel: channelName });
    setHandleInput('');
  };

  const likeScale = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1.5],
  });

  const likeOpacity = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const otherUserId = () => {
    const activity = activityData?.activities?.find((item: any) => item?.type === 'create');
    return activity?.user?._id;
  };

  useEffect(() => {
    const otherUser = otherUserId();
    if (otherUser && user?.followers) {
      const isFollowed =
        user.followers.find((followerId: string) => followerId === otherUser) !== undefined;
      setFollowed(isFollowed);
    }
  }, [activityData]);

  const followUnfollowUser = async () => {
    const userId: any = user?._id;
    // console.log('🚀 ~ followUnfollowUser ~ userId:', userId);
    try {
      const response = await Api.followUnFollowUseer(userId, followed);
      // console.log('🚀 ~ followUnfollowUser ~ response:', response);
      setFollowed(prev => !prev);
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };
  return (
    <ImageBackground
      className="flex-1 bg-black h-full w-full"
      style={isBackground && { backgroundColor: isBackground }}
      source={isBackground && require('../../../../assets/images/user-join.png')}>
      {isJoined && (
        <React.Fragment key={0}>
          <RtcSurfaceView canvas={{ uid: 0 }} style={styles.videoView} />
        </React.Fragment>
      )}
      <DoubleTap
        doubleTap={() => {
          console.log('double tap');
          handleLike();
        }}
        delay={200}
        style={{ flex: 1 }}>
        <View className="py-8 px-5 flex-1">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-4">
              <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
                {activityData?.activities?.map((item: any) => {
                  return (
                    item?.type === 'create' && (
                      <>
                        <View>
                          <Image
                            source={{ uri: getImageLink(item?.user?.photo?.mediaId) }}
                            className="w-[29.28px] h-[29.28px] rounded-full"
                          />
                          <View className="absolute -bottom-2 left-[30%]">
                            <PlusSvg />
                          </View>
                        </View>
                        {/* User1 */}
                        <View className="flex-row items-center ml-1">
                          <View className="mr-1">
                            <Crown />
                          </View>
                          {/* {activityData?.activities?.map((item: any) => {
                        return (
                          item?.type === 'create' && ( */}
                          <Text
                            className={`text-white text-[9.51px] ${
                              isViewer && 'ml-[5.72px]'
                            } text-center`}>
                            {item?.user?.userName}
                          </Text>
                          {/* )
                        );
                      })} */}
                        </View>
                        {isViewer && !followed ? (
                          <TouchableOpacity
                            onPress={followUnfollowUser}
                            className="bg-[#52C3FF] ml-[5.72px] rounded-[24px] py-[4px] px-[10px]">
                            <Text className="font-medium text-[8px] text-white">Follow</Text>
                          </TouchableOpacity>
                        ) : (
                          <View />
                        )}
                      </>
                    )
                  );
                })}
              </View>
              {isViewer && <ShoppingBag />}
            </View>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center gap-1">
                {[...(dataForCohost?.users || []), ...(dataForCohost?.cohost || [])]
                  ?.slice(0, 2)
                  ?.map((item: any) => {
                    return (
                      <Image
                        key={item?._id} // Add a unique key prop if possible
                        source={{
                          uri: getImageLink(item?.user?.photo?.mediaId || item?.photo?.mediaId),
                        }}
                        className="w-[25px] h-[25px] rounded-full"
                      />
                    );
                  })}
              </View>
              <TouchableOpacity
                onPress={() => {
                  // setIsViewRanking(true)
                }}
                className="w-[34px] h-[34px] items-center justify-center rounded-full bg-[#ffffff3b]">
                <Text className="text-white">
                  {(dataForCohost?.users?.length || 0) + (dataForCohost?.cohost?.length || 0)}
                </Text>
              </TouchableOpacity>
              <Icons.CrossIcon
                color="#fff"
                onPress={() => {
                  if (isViewer) {
                    leave();
                  } else if (!isViewer && isSeller) {
                    setIsGoLiveModal(true);
                  } else {
                    leave();
                  }
                }}
              />
            </View>
          </View>
          <View className="flex-row items-center gap-4 pt-2 pl-2">
            <View className="flex-row items-center">
              <Union />
              <Text className="text-white ml-1 text-[12.88px] font-medium">
                {likeCount ? likeCount : 0}
              </Text>
            </View>
            <View className="flex-row items-center">
              <CowriesSmall />
              <Text className="text-white text-[12.88px] font-medium">
                {cowriesData ? cowriesData[hostId] : 0}
              </Text>
            </View>
          </View>
          <View className="justify-end flex-1 w-full">
            {isLiked && (
              <Animated.View
                style={{
                  position: 'absolute',
                  top: '30%',
                  left: '30%',
                  transform: [{ scale: likeScale }],
                  opacity: likeOpacity,
                  zIndex: 1000,
                }}>
                <AntDesign name="heart" color="red" size={80} />
              </Animated.View>
            )}
            {isSeller && (
              <ProductsVerticalList
                setIsFoodProductModal={setIsFoodProductModal}
                foodItem={allMenus}
                inputFocus={inputFocus}
                isSeller={isSeller}
                btnText={isViewer ? 'Items' : 'Inventory'}
                highlightMenu={hightlightMenu}
              />
            )}
            {/* add comment Messaeg ui  */}
            <View className="mb-4 h-[50%]">
              {myAllActivityData && (
                <FlatList
                  style={{ width: SCREEN_WIDTH * (2 / 3) }}
                  data={myAllActivityData}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => {
                    return item?.type === 'comment' ? (
                      <Comments item={item} commentsReply={commentsReply} />
                    ) : item.type === 'like' ? (
                      <CommentsActivity item={item} />
                    ) : item.type === 'gift' ? (
                      <GiftActivity item={item} />
                    ) : (
                      <></>
                    );
                  }}
                />
              )}
            </View>

            {isViewer && (
              <Text className="text-[#fff] text-10 mb-4 font-thin ">
                Price = £25/order + £3.5 Delivery fee
              </Text>
            )}
          </View>
        </View>
        <View className="flex-row px-5 pb-5 items-center justify-between bg-black z-50">
          {!isViewer ? (
            <>
              {!inputFocus && (
                <>
                  <TouchableOpacity onPress={() => navigation.navigate('Sales')}>
                    <Sales />
                    <Text className="text-[10px] text-center  text-white tracking-[-0.43px]">
                      Sales
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setIsBrowseModal(true)}>
                    <Inventory />
                    <Text className=" text-[10px] text-center text-white tracking-[-0.43px]">
                      Inventory
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : (
            !inputFocus && (
              <>
                <TouchableOpacity
                  onPress={() => {
                    setShowSwipeBtn(!ShowSwipeBtn);
                  }}>
                  <CommentsBubble width={30} height={30} />
                  <Text className="text-white text-8">comment</Text>
                </TouchableOpacity>
              </>
            )
          )}

          {ShowSwipeBtn && isViewer ? (
            <SwipeButton
              onToggle={(state: boolean) => {
                //consider only true and neglect false
                if (!!state) setProductDetailsModalVisible(state);
              }}
            />
          ) : (
            <>
              <TextInput
                placeholder="Write comment"
                placeholderTextColor="gray"
                className={`text-[#C9CEDA] ${
                  commentReply && 'text-[#C9CEDA] text-[10px] tracking-[0.5px]'
                } border w-[55%] ${inputFocus && 'w-full'} border-green-500 rounded-full px-6 py-3`}
                onFocus={() => setInputFocus(true)}
                onBlur={() => setInputFocus(false)}
                onSubmitEditing={handleDone}
                returnKeyType="done"
                blurOnSubmit
                autoFocus
                ref={inputRef}
                value={
                  // commentReply && `Reply to @${commentReply}`
                  handleInput
                }
                onChangeText={setHandleInput}
              />
              <>
                {inputFocus && (
                  <TouchableOpacity onPress={handleComments} className="absolute right-8 pb-5">
                    <SendIcon />
                  </TouchableOpacity>
                )}
              </>
            </>
          )}
          {isSeller && isViewer && (
            <TouchableOpacity onPress={() => setBrowseItemsModalVisible(true)}>
              <ShopIcon width={30} height={30} />
            </TouchableOpacity>
          )}

          {!isViewer ? (
            !inputFocus && (
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Mic />
              </TouchableOpacity>
            )
          ) : (
            <TouchableOpacity onPress={() => handleCowriesStream('apple')}>
              <AppleWithBg />
            </TouchableOpacity>
          )}
          {!inputFocus && (
            <TouchableOpacity onPress={() => setIsLiveShare(true)}>
              <Share />
            </TouchableOpacity>
          )}
        </View>
      </DoubleTap>
      <LiveRequest
        isVisibleLiveRequest={isVisibleLiveRequest}
        setIsVisibleLiveRequest={setIsVisibleLiveRequest}
      />
      <HostModal
        visible={removeGuest}
        onClose={setRemoveGuest}
        modalHeading="Remove guest"
        modalText="Are you sure you want to remove @username from this Live broadcast"
        // modalText2="Your followers will be notified that you are going live"
        buttonText="Cancel"
        buttonText1="Remove"
        // singleButton={true}
        onPressButton={() => setRemoveGuest(false)}
        onPressButton1={() => removeUserGuest(removeGuestId)}
      />
      <ViewRanking isVisible={isViewRanking} setIsVisible={setIsViewRanking} />
      <ShareLive channelName={channelName} isVisible={isLiveShare} setIsVisible={setIsLiveShare} />
      <GoliveModal
        visible={isGoLiveModal}
        onClose={() => setIsGoLiveModal(false)}
        modalHeading="End Live"
        modalText="Are you sure you want to end this Live broadcast?"
        buttonText="Cancel"
        buttonText1="End"
        onPressButton={() => setIsGoLiveModal(false)}
        onPressButton1={() => {
          leave();
          navigation.goBack();
        }}
      />
      <FoodProductModal
        foodData={allMenus}
        visible={isFoodProductModal}
        setIsVisible={setIsFoodProductModal}
        removeMenu={removeMenu}
        highlightMenu={highlightMenu}
      />
      <BrowseItems isVisible={browseItemsModalVisible} setIsVisible={setBrowseItemsModalVisible} />
      <SellBrowseModal
        menuID={menuID}
        menus={menus}
        isVisible={isBrowseModal}
        setIsVisible={setIsBrowseModal}
      />
      <ProductDetailsModal
        isVisible={ProductDetailsModalVisible}
        setIsVisible={setProductDetailsModalVisible}
      />
      <SendFruit
        isVisibleSendFruit={isVisibleSendFruit}
        setIsVisibleSendFruit={setIsVisibleSendFruit}
        cowriesValue={cowriesCount ? cowriesCount : 0}
        handleCowriesStream={handleCowriesStream}
      />
    </ImageBackground>
  );
};

export default SellLiveScreen;

const getPermission = async () => {
  if (Platform.OS === 'android') {
    await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.RECORD_AUDIO]);
  }
};

const styles = StyleSheet.create({
  videoView: { width: sW, height: sH, position: 'absolute' },
  container: {
    position: 'absolute',
    right: 0,
    bottom: 40,
    zIndex: 1,
    // height: '80%',
  },
  arrowButton: {
    alignItems: 'center',
  },
  scrollContainer: {
    alignItems: 'center',
  },
  itemContainer: {
    width: 94.06,
    height: 150.49,
    borderWidth: 1,
    borderColor: 'white',
    alignItems: 'center',
    borderRadius: 7.32,
    marginBottom: 18.81,
  },
  image: {
    borderRadius: 7.32,
    width: '100%',
    height: '100%',
  },
  text: {
    color: '#FBFBFB',
    fontWeight: 'bold',
    fontSize: 14.02,
    position: 'absolute',
    top: '50%',
  },
});

const ProductsVerticalList = ({
  inputFocus,
  isSeller,
  foodItem,
  setIsFoodProductModal,
  btnText,
  highlightMenu,
}: any) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const COMPONENT_WIDTH = SCREEN_WIDTH * (1 / 3) - SPACING;

  //functions
  const toogleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  //render functions
  const renderItem = ({ item, index, isDiplay = false }: any) => {
    return (
      <TouchableOpacity
        key={index}
        onPress={() => setIsFoodProductModal(true)}
        // onPress={() => setIsFoodProductModal(true)}
        style={{
          ...styles.itemContainer,
          ...(isDiplay && { borderWidth: 4, borderColor: '#00A423', marginBottom: 5 }),
        }}>
        <Image source={{ uri: getImageLink(item?.photos?.[0]?.mediaId) }} style={styles.image} />
        <Text style={styles.text}>{`00${index + 1}`}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <>
      {/* {foodItem && ( */}
      <View
        style={{
          position: 'absolute',
          right: 0,
          zIndex: 2,
          height: isCollapsed ? (inputFocus ? '90%' : '70%') : '90%',
          bottom: 50,
        }}>
        <TouchableOpacity onPress={toogleCollapse} activeOpacity={0.7}>
          <View
            style={{
              backgroundColor: '#03A9F4',
              borderRadius: 50,
              borderWidth: 1,
              borderColor: '#fefefe',
              padding: 5,
            }}>
            <Text
              style={{
                color: '#fff',
                alignSelf: 'center',
              }}>
              {btnText}
            </Text>
          </View>
          <View
            style={{
              alignSelf: 'center',
            }}>
            <Entypo name={isCollapsed ? 'chevron-up' : 'chevron-down'} size={30} color="#fff" />
          </View>
        </TouchableOpacity>
        <FlatList
          style={{
            width: COMPONENT_WIDTH,
            height: '100%',
          }}
          contentContainerStyle={{
            alignContent: 'center',
            alignItems: 'center',
          }}
          data={foodItem}
          keyExtractor={item => item._id}
          renderItem={renderItem}
        />
        {isCollapsed && (
          <View
            style={{
              paddingTop: SPACING / 2,
              width: COMPONENT_WIDTH,
              alignContent: 'center',
              alignItems: 'center',
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderTopColor: '#fff',
              borderBottomColor: '#fff',
              marginBottom: SPACING,
              // height: '30%'
            }}>
            <Text
              style={{
                color: '#fff',
                alignSelf: 'center',
                fontSize: 10,
                fontStyle: 'italic',
                backgroundColor: '#000',
                marginBottom: SPACING / 2,
                paddingHorizontal: SPACING,
                paddingVertical: 3,
                borderRadius: 100,
              }}>
              Displaying
            </Text>
            {renderItem({ item: highlightMenu, index: 0, isDiplay: true })}
          </View>
        )}
      </View>
      {/* )} */}
    </>
  );
};
