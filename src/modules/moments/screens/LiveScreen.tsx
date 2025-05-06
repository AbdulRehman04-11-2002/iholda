import {
  Alert,
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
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
import { appId, channelName, SPACING, token, uid } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import { BrowseItems } from '../components/BrowseItems';
import { ProductDetailsModal } from '../components/ProductDetailsModal/ProductDetailsModal';
import SendFruit from '../components/SendFruit';
import { ShopIcon } from '../../../../assets';
import Share from '../../../../assets/svg/Share.svg';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';
import Live from '../../../../assets/svg/Video.svg';
import Gift from '../../../../assets/svg/Gift.svg';
import Mic from '../../../../assets/svg/Mic.svg';
import Video from '../../../../assets/svg/VideoLive.svg';
import SendIcon from '../../../../assets/svg/sendIcon.svg';
import CowriesSmall from '../../../../assets/svg/CowriesSmall.svg';
import Union from '../../../../assets/svg/Union.svg';
import PlusSvg from '../../../../assets/svg/WhiteBgPlus.svg';
import HostModal from '../components/HostModal';
import Api from '../../../services/Api';
import RequestSentModal from '../components/RequestSentModal';
import { useDispatch, useSelector } from 'react-redux';
import socketService from '../../../services/Socket';
import { userSelector } from '../../../store/auth/userSelectors';
// import { DoubleTap } from '@makakwastaken/react-native-double-tap';
import CommentsActivity from '../components/CommentsActivity';
import GiftActivity from '../components/GiftActivity';
import { getImageLink } from '../helpers/imageHelpers';
import Crown from '../../../../assets/svg/crown.svg';
import { setClearSendRequestList, setStreamToken, setUserList } from '../../../store/golive';
import EmojiButton from '../components/EmojiButton';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Dimensions } from 'react-native';
import CardSheet from '../components/CardSheet';
import ReachargeSheet from '../components/RechargeSheet';

const LiveScreen = ({ navigation, route }: any) => {
  const { params }: any = useRoute();
  const { mainHost }: any = params || {};
  const foodeItem = route?.params?.foodeItem;
  const [isVisibleLiveRequest, setIsVisibleLiveRequest] = React.useState(false);
  const [isViewRanking, setIsViewRanking] = React.useState(false);
  const [isFoodProductModal, setIsFoodProductModal] = React.useState(false);
  const [isLiveShare, setIsLiveShare] = React.useState(false);
  const [isGoLiveModal, setIsGoLiveModal] = React.useState(false);
  const [browseItemsModalVisible, setBrowseItemsModalVisible] = useState(false);
  const [ProductDetailsModalVisible, setProductDetailsModalVisible] = useState(false);
  // const [first, setfirst] = useState(second)

  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);

  const [isViewer, setIsViewer] = useState(params?.isViewer);
  let skip = useRef(false);
  const agoraEngineRef = useRef<IRtcEngine>(); // IRtcEngine instance
  const [isJoined, setIsJoined] = useState(false); // Whether the local user has joined the channel
  const [remoteUids, setRemoteUids] = useState<any>([]); // Remote user UID
  const [selectedRemoteUser, setSelectedRemoteUser] = useState<any>();
  const [inputFocus, setInputFocus] = useState(false);
  const [commentReply, setCommentReply] = useState<any>();
  const [handleInput, setHandleInput] = useState<any>();
  const inputRef = useRef<any>(null);
  const [isBackground, setIsBackground] = useState<any>('');
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [joinLiveModal, setJoinLiveModal] = useState<boolean>(false);
  const [requestSentModal, setRequestSentModal] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<any>('');
  const [activityData, setActivityData] = useState<any>([]);
  const [myAllActivityData, setMyAllActivityData] = useState<any>([]);
  const [cowriesCount, setCowriesCount] = useState<any>('');
  const [likeCount, setLikeCount] = useState<any>('');
  const [dataForCohost, setDataFOrCohost] = useState<any>([]);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [isMicEnabled, setisMicEnabled] = useState(false);
  const translateYAnim = useRef(new Animated.Value(0)).current; // Initial position (Y-axis)
  const translateXAnim = useRef(new Animated.Value(0)).current; // Initial position (X-axis)
  const opacityAnim = useRef(new Animated.Value(1)).current; // Initial opacity
  const [emojiName, setEmojiName] = useState('');
  const [socketEmojiSource, setSocketEmojiSource] = useState<any>(null);
  const [cowriesData, setCowriesData] = useState<any>(null);
  const [hostId, setHostId] = useState<any>(null);
  const [isVisibleCardSheet, setIsVisibleCardSheet] = React.useState(false);
  const [isVisibleRechargeSheet, setIsVisibleRechargeSheet] = React.useState(false);
  const [isAnimating, setIsAnimating] = useState(false); // State to control visibility

  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  const dispatch = useDispatch();
  const otherUserId = () => {
    const activity = activityData?.activities?.find((item: any) => item?.type === 'create');
    return activity?.user?._id;
  };

  const { user }: any = useSelector(userSelector);
  const [followed, setFollowed] = useState<boolean>(false);

  useEffect(() => {
    getAllFoolowers();
  }, []);

  const getAllFoolowers = async () => {
    try {
      const response: any = await Api.getFollowers(user?._id);
      if (response?.data?.data) {
        const updatedData = response.data.data.map((item: any) => {
          // console.log('🚀 ~ response?.data.data.map ~ item:', item);
          return {
            ...item,
            isInvited: false, // Adding isInvited key with initial value as false
          };
        });

        dispatch(setUserList(updatedData)); // Saving the updated array with the new key
      }
    } catch (error) {
      console.log('🚀 ~ getAllFoolowers ~ error:', error);
    }
  };

  useEffect(() => {
    const otherUser = otherUserId();
    if (otherUser && user?.followersCount) {
      const isFollowed =
        user.followers.find((followerId: string) => followerId === otherUser) !== undefined;
      setFollowed(isFollowed);
    }
  }, [activityData]);
  const { channelName, streamToken } = useSelector((state: any) => state.goLive);

  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;

  // Initialize the engine when starting the App
  useEffect(() => {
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
  };

  const setupVideoSDKEngine = async (token?: any) => {
      console.log('Starting SDK setup, isViewer:', isViewer);
      try {
        // Cleanup existing engine
        if (agoraEngineRef.current) {
          agoraEngineRef.current.leaveChannel();
          agoraEngineRef.current.removeAllListeners();
          agoraEngineRef.current = undefined;
        }
        
        // Check permissions
        if (Platform.OS === 'android') {
          const permissionGranted = await getPermission();
          if (!permissionGranted) {
            console.error('Required permissions not granted');
            return;
          }
        }
        
        // Create and initialize engine
        agoraEngineRef.current = createAgoraRtcEngine();
  
        const agoraEngine = agoraEngineRef.current;
        
        console.log('Agora engine created:', !!agoraEngineRef.current);
  
        await agoraEngine.initialize({
          appId: appId,
        });
    
        // Enable video with proper configuration
        agoraEngine.enableVideo();
        console.log('Video enabled');
        agoraEngine.setVideoEncoderConfiguration({
          dimensions: {
            width: 640,  // More moderate size
            height: 360,
          },
          frameRate: 15, // Lower for more stable connection
          bitrate: 800,  // Adjust based on network conditions
          orientationMode: 0, // ORIENTATION_MODE_ADAPTIVE
        });
        
        // Register event handlers
        agoraEngine.registerEventHandler({
          onJoinChannelSuccess: (connection, elapsed) => {
            console.log(`Successfully joined channel: ${connection.channelId}, elapsed: ${elapsed}ms`);
            
            setIsJoined(true);
          },
          onUserJoined: (connection, remoteUid, elapsed) => {
            console.log(`Remote user joined: ${remoteUid}, elapsed: ${elapsed}ms`);
            handleUserJoin(remoteUid);
          },
          onUserOffline: (connection, remoteUid, reason) => {
            console.log(`Remote user left: ${remoteUid}, reason: ${reason}`);
            setRemoteUids(prevUids => prevUids.filter(uid => uid !== remoteUid));
          },
          // Video frame events
          onFirstLocalVideoFrame: (width, height, elapsed) => {
            console.log(`First local video frame rendered: ${width}x${height}, elapsed: ${elapsed}ms`);
          },
          onFirstRemoteVideoFrame: (uid, width, height, elapsed) => {
            console.log(`First remote video frame rendered for user ${uid}: ${width}x${height}, elapsed: ${elapsed}ms`);
          },
          onRemoteVideoStateChanged: (uid, state, reason, elapsed) => {
            console.log(`Remote video state changed for user ${uid}: state=${state}, reason=${reason}`);
          },
          onError: (err, msg) => {
            console.error(`Agora error: code=${err}, message=${msg}`);
          }
        });
        
        // Start video preview for broadcasters
        if (!isViewer) {
          agoraEngine.startPreview(1);
          console.log("Started local preview");
        }
        
        // Join channel
        console.log(`Joining channel ${channelName} with token: ${token?.substring(0, 10)}...`);
        await join(token);
    
        return;
      } catch (e) {
        console.error('Error setting up Agora SDK:', e);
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

  const leave = async () => {
    try {
      if (isViewer) {
        agoraEngineRef.current?.leaveChannel();
        const response: any = await Api.leaveStram({ channelName });
        console.log('🚀 ~ endStream ~ response1:', response);
        if (response?.statusCode === 200) {
          navigation.goBack();
        }
      } else if (mainHost && !isViewer) {
        agoraEngineRef.current?.leaveChannel();
        const response: any = await Api.leaveStram({ channelName });
        console.log('🚀 ~ endStream ~ response2:', response);
        if (response?.status) {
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
    console.log('🚀 ~ showMessage ~ msg:', msg);
    // setMessage(msg);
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
  };

  const commentsReply = (reply: any) => {
    // console.log('🚀 ~ commentsReply ~ reply:', reply);
    setCommentReply(reply);
    setInputFocus(true); // Ensure input is focused when replying
    inputRef.current?.focus();
  };

  const removeUserGuest = async (cohostId: string) => {
    console.log('cohostid', cohostId, channelName);
    try {
      const response: any = await Api.removeCoHost({ channelName, cohostId }); // Correct key name is 'cohostId'
      console.log('responseremoveUserGuest', response);
      if (response?.statusCode === 200) {
        setRemoveGuest(false);
      }
    } catch (error) {
      console.log('🚀 ~ callRequestForCohost ~ error:', error);
    }
  };

  const callRequestForCohost = async () => {
    try {
      const response: any = await Api.requestForCohost({ channelName });
      if (response?.statusCode === 200) {
        setRequestSentModal(true);
        setJoinLiveModal(false);
      }
    } catch (error) {
      console.log('🚀 ~ callRequestForCohost ~ error:', error);
    }
  };

  const handleMyNewComments = (newComment: string) => {
    setMyAllActivityData((prev: any) => [...prev, newComment]);
  };

  const handleActivities = (activity: any) => {
    console.log('🚀 ~ handleActivities ~ activity:', activity);
    setActivityData(activity);
  };

  const handleNewCowriesStream = (cowries: any) => {
    console.log('🚀 ~ handleCowriesStream ~ cowries listen:', cowries);
    setCowriesCount(cowries?.cowriesCount);
    setMyAllActivityData((prev: any) => [...prev, cowries]);
    if (cowries?.message === 'Not enough cowries' && isViewer) {
      setIsVisibleCardSheet(true);
    }

    setCowriesData((prevCowriesMap: any) => {
      const updatedCowriesMap = { ...prevCowriesMap };

      if (cowries?.host && updatedCowriesMap[cowries.host] !== undefined) {
        updatedCowriesMap[cowries.host] = cowries.cowriesCount; // Update the cowries count for the host
      }

      console.log('Updated Cowries Map:', updatedCowriesMap);

      return updatedCowriesMap;
    });
  };

  const onClose = () => {
    setIsVisibleCardSheet(false);
    setIsVisibleRechargeSheet(true);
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

  const handleInviteCohost = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };
  const handleRequest = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };

  const handleJoinStream = (data: any) => {
    socketService.emit('get-activities', { channel: channelName });
    console.log(data, 'joinStreamData');
    // handleUserToken(user)
    setIsJoined(true);
    setSelectedRemoteUser(null);
   
    setupVideoSDKEngineAndJoin(streamToken);
   
    
    setDataFOrCohost(data);
    let cowriesMap = {};

    if (data?.createdBy && data?.cowriesCount !== 0) {
      cowriesMap[data?.createdBy] = data.cowriesCount; // Add host's ID and cowries count
    }
    const cohosts = data?.coHosts || []; // Handle case where cohost array is empty
    cohosts.forEach((cohost: any) => {
      if (cohost?._id && cohost?.cowriesCount !== undefined) {
        cowriesMap[cohost._id] = cohost.cowriesCount; // Add cohost's ID and cowries count
      } else if (cohost?._id) {
        cowriesMap[cohost._id] = 0; // If cowries count is not available, set to 0
      }
    });
    console.log('Cowries count mapping:', cowriesMap);
    setHostId(data?.createdBy);
    setCowriesData(cowriesMap);
   
  };

  const handleLeaveStream = (data: any) => {
    console.log('🚀 ~ handleLeaveStream ~ data:', data, isViewer);
    setDataFOrCohost(data);
  };

  const handleUserToken = async (data: any) => {
    console.log('🚀 ~ handleUserToken ~ data:', isViewer, user?._id);
    const payload = {
      channelName,
      role: 'publisher',
    };
    const response: any = await Api.agoraToken(payload);
    console.log(response, 'agoraResponse')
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

  const emojiMap = {
    heart_eyes: require('../../../../assets/images/love.png'),
    rofl: require('../../../../assets/images/laugh.png'),
    fire: require('../../../../assets/images/fire.png'),
    kiss: require('../../../../assets/images/kiss.png'),
    mute: require('../../../../assets/images/sound.png'),
    hands_up: require('../../../../assets/images/sound.png'),
    heart_hands: require('../../../../assets/images/heart.png'),
  };
  const handleEmoji = (data: any) => {
    console.log('🚀 ~ handleEmoji ~ data:', data);
    setEmojiName(data.emoji);
    //@ts-ignore
    setSocketEmojiSource(emojiMap[data.emoji]);
    startAnimation(true, data);
  };
  const startAnimation = (isSocketListen: boolean = false, data: any) => {
    const randomX = Math.random() * (screenWidth - 50);
    setIsAnimating(true);
    Animated.parallel([
      Animated.timing(translateYAnim, {
        toValue: -screenHeight,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(translateXAnim, {
        toValue: randomX - screenWidth / 2,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 3000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateYAnim.setValue(0);
      translateXAnim.setValue(0);
      opacityAnim.setValue(1);
      setIsAnimating(false);
    });
  };

  const handleEndStream = (response: any) => {
    console.log('🚀 ~ handleEndStream ~ data:', response, response.message);

    const { data, message, statusCode } = response;
    console.log('🚀 ~ handleEndStream ~ message:', message);

    if (message === 'Stream ended') {
      agoraEngineRef.current?.leaveChannel();
      navigation.goBack();
    } else if (message === 'Stream left successfully' && data?.users?.includes(user?._id)) {
      try {
        agoraEngineRef.current?.leaveChannel();
        navigation.goBack();
      } catch (error) {
        console.error('Error leaving the channel:', error);
      }
    } else {
      agoraEngineRef.current?.leaveChannel();
      navigation.goBack();
    }
  };
  const leaveStream = async () => {
    agoraEngineRef.current?.leaveChannel();
    const response: any = await Api.leaveStram({ channelName });
    console.log('🚀 ~ endStream ~ response:', response);
    if (response?.statusCode === 200) {
      navigation.goBack();
    }
  };
  useEffect(() => {
    if (isViewer) {
      socketService.emit(`join-stream`, {
        userId: user?._id,
        channel: channelName,
      });
    }
    return () => {
      leaveStream();
    };
  }, []);

  useEffect(() => {
    // console.log('this useEffect is run');
    socketService.on(`join-stream`, handleJoinStream);
    socketService.on(`leave-stream-${channelName}`, handleLeaveStream);
    socketService.on(`get-comment-${channelName}`, handleMyNewComments);
    socketService.on(`get-activities`, handleActivities);
    socketService.on(`like-stream-${channelName}`, handleNewLikes);
    socketService.on(`cowries-stream-${channelName}`, handleNewCowriesStream);
    socketService.on(`invite-for-cohost-${user?._id}`, handleInviteCohost);
    socketService.on(`request-for-cohost-${user?._id}`, handleRequest);
    socketService.on(`emoji-stream-${channelName}`, handleEmoji);

    return () => {
      socketService.removeListener(`join-stream`, handleJoinStream);
      socketService.removeListener(`leave-stream-${channelName}`, handleLeaveStream);
      socketService.removeListener(`get-comment-${channelName}`, handleMyNewComments);
      socketService.removeListener(`like-stream-${channelName}`, handleNewLikes);
      socketService.removeListener(`cowries-stream-${channelName}`, handleNewCowriesStream);
      socketService.removeListener(`get-activities-${channelName}`, handleActivities);
      socketService.removeListener(`-cohost-${user?._id}`, handleInviteCohost);
      socketService.removeListener(`request-for-cohost-${user?._id}`, handleRequest);
      socketService.removeListener(`emoji-stream-${channelName}`, handleEmoji);
    };
  }, []);

  useEffect(() => {
    socketService.emit('get-activities', { channel: channelName });
  }, [isViewer, channelName]);

  const switchToHost = () => {
    //joined as cohost
    agoraEngineRef.current?.setClientRole(ClientRoleType.ClientRoleBroadcaster);
  };

  const handleComments = () => {
    const socketData = {
      userId: user?._id,
      channel: channelName,
      text: handleInput,
    };
    socketService.emit('send-comment', socketData);
    socketService.emit('get-activities', { channel: channelName });
    setHandleInput('');
  };

  const handleNewLikes = (newLikes: any) => {
    setLikeCount(newLikes?.likeCount);
    setMyAllActivityData((prev: any) => [...prev, newLikes]);
  };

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

  const likeScale = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1.5],
  });

  const likeOpacity = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const followUnfollowUser = async () => {
    const userId: any = user?._id;
    try {
      const response = await Api.followUnFollowUseer(userId, followed);
      setFollowed(prev => !prev);
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };

  const switchCamera = (state: any) => {
    agoraEngineRef.current?.muteLocalVideoStream(state);
    setIsCameraEnabled(state);
  };

  const switchMic = async (state: any) => {
    agoraEngineRef.current?.muteLocalAudioStream(state);
    setisMicEnabled(state);
  };

  return (
    <>
      <View className="flex-1 bg-black h-full w-full">
        {isJoined ? (
          <>
            {isViewer && remoteUids?.length !== 0 && selectedRemoteUser && (
              <React.Fragment key={selectedRemoteUser.uid}>
                <RtcSurfaceView canvas={{ uid: selectedRemoteUser.uid }} style={styles.videoView} />
              </React.Fragment>
            )}
            {!isViewer && (
              <>
                {selectedRemoteUser ? (
                  <React.Fragment key={selectedRemoteUser.uid}>
                    <RtcSurfaceView
                      canvas={{ uid: selectedRemoteUser.uid }}
                      style={styles.videoView}
                    />
                  </React.Fragment>
                ) : (
                  <React.Fragment key={0}>
                    <RtcSurfaceView canvas={{ uid: 0 }} style={styles.videoView} />
                  </React.Fragment>
                )}
              </>
            )}
          </>
        ) : null}
        
         
          <View className="py-8 px-5 flex-1">
            <View className="flex-row items-center justify-between">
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
                          {isViewer && !followed && (
                            <View className="absolute -bottom-2 left-[30%]">
                              <PlusSvg />
                            </View>
                          )}
                        </View>
                        {/* User1 */}
                        <View className="flex-row items-center ml-1">
                          <View className="mr-1">
                            <Crown />
                          </View>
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

              <View className="flex-row items-center gap-2">
                <View className="flex-row items-center gap-1">
                  {[...(dataForCohost?.users || []), ...(dataForCohost?.cohost || [])]
                    .slice(0, 2)
                    .map((item: any) => {
                      console.log('item', dataForCohost);
                      return (
                        <Image
                          key={item?._id} // Accessing _id directly from item
                          source={{
                            uri: getImageLink(item?.user?.photo?.mediaId || item?.photo?.mediaId),
                          }} // Accessing photo from item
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
                    } else if (!isViewer && mainHost) {
                      setIsGoLiveModal(true);
                    } else {
                      leaveStream();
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
              {/* Like Animation */}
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
              {/* add comment Messaeg ui  */}
              {dataForCohost?.cohost?.length > 0 && (
                <View className="w-full absolute top-0">
                  <ScrollView contentContainerStyle={{ alignItems: 'flex-end' }}>
                    <FlatList
                      data={[dataForCohost.host].concat(
                        dataForCohost.cohost?.map((cohost: any) => cohost.user) || []
                      )}
                      keyExtractor={item => item?._id}
                      renderItem={({ item }) => {
                        const joinedUser = agoraEngineRef.current?.getUserInfoByUserAccount(
                          item?._id
                        );
                        console.log('userJoined', item?._id);
                        const cowriesCount = cowriesData ? cowriesData[item?._id] || 0 : 0; // Default to 0 if ID not found
                        return (
                          <TouchableOpacity
                            onPress={() => {
                              setSelectedRemoteUser(joinedUser);
                              setHostId(item?._id);
                              console.log(
                                'userJoined.....',
                                joinedUser,
                                selectedRemoteUser,
                                item?._id
                              );
                            }}
                            className={`w-[76.08px] z-40 mt-2 h-[118.4px] rounded-[4px] justify-center items-center border border-gray-300`}>
                            {dataForCohost?.host?._id === user?._id && item?._id !== user?._id && (
                              <TouchableOpacity
                                onPress={() => {
                                  setRemoveGuest(true);
                                  setRemoveGuestId(item);
                                  console.log('remove', item, removeGuestId);
                                }}
                                className="w-[15.64px] h-[15.64px] z-50 justify-center items-center absolute left-0 -top-1 border-[1.17px] border-[#292D32] bg-[#D9D9D9] rounded-full">
                                <View className="w-[6.26px] border-[1.17px] border-[#292D32]" />
                              </TouchableOpacity>
                            )}
                            <React.Fragment key={joinedUser?.uid}>
                              <RtcSurfaceView
                                canvas={{ uid: joinedUser?.uid }}
                                className="h-full w-full"
                              />
                            </React.Fragment>
                            <View className="flex-row items-center absolute bottom-1">
                              <CowriesSmall />
                              <Text className="text-white text-[10.39px] font-medium">
                                {cowriesCount}
                              </Text>
                            </View>
                          </TouchableOpacity>
                        );
                      }}
                    />
                  </ScrollView>
                </View>
              )}
              <View className="mb-4 h-[50%]">
                {myAllActivityData && (
                  <FlatList
                    style={{ width: SCREEN_WIDTH * (2 / 3) }}
                    data={myAllActivityData}
                    inverted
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
              {isViewer && !inputFocus && (
                <View className="mb-4 flex-row items-center justify-between">
                  <EmojiButton
                    source={require('../../../../assets/images/love.png')}
                    emoji={'heart_eyes'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/laugh.png')}
                    emoji={'rofl'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/fire.png')}
                    emoji={'fire'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/kiss.png')}
                    emoji={'kiss'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/sound.png')}
                    emoji={'mute'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/clap.png')}
                    emoji={'hands_up'}
                  />
                  <EmojiButton
                    source={require('../../../../assets/images/heart.png')}
                    emoji={'heart_hands'}
                  />
                </View>
              )}
              {isAnimating && (
                <View style={styles.containerImage}>
                  <Animated.View
                    style={[
                      styles.animatedImage,
                      {
                        transform: [{ translateY: translateYAnim }, { translateX: translateXAnim }],
                        opacity: opacityAnim,
                      },
                    ]}>
                    <Image source={socketEmojiSource} style={styles.staticImage} />
                  </Animated.View>
                </View>
              )}
            </View>
          </View>
        
        <View className="flex-row px-5 pb-5 items-center justify-between bg-black z-50">
          {!inputFocus && (
            <TouchableOpacity
              disabled={!mainHost && !isViewer}
              onPress={() => (isViewer ? setJoinLiveModal(true) : setIsVisibleLiveRequest(true))}>
              <Live />
            </TouchableOpacity>
          )}

          <TextInput
            placeholder="Write comment"
            placeholderTextColor="gray"
            className={`text-[#C9CEDA] ${
              commentReply && 'text-[#C9CEDA] text-[10px] tracking-[0.5px]'
            } border w-[55%] ${
              inputFocus && 'w-full'
            } border-green-500 rounded-full px-6 py-3 mt-2`}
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
          {inputFocus && (
            <TouchableOpacity onPress={handleComments} className="absolute right-8 pb-5">
              <SendIcon />
            </TouchableOpacity>
          )}

          {!inputFocus && (
            <>
              <>
                {!isViewer ? (
                  <TouchableOpacity
                    onPress={() => {
                      switchCamera(!isCameraEnabled);
                    }}>
                    {isCameraEnabled ? (
                      <FontAwesome name="video-camera" color="white" size={32} />
                    ) : (
                      <Video />
                    )}
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => handleCowriesStream('apple')}>
                    <AppleWithBg />
                  </TouchableOpacity>
                )}
              </>
              {!isViewer ? (
                <TouchableOpacity
                  onPress={() => {
                    switchMic(!isMicEnabled);
                  }}>
                  {isMicEnabled ? (
                    <Ionicons name="mic-circle-outline" color="white" size={35} />
                  ) : (
                    <Mic />
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => setIsVisibleSendFruit(true)}>
                  <Gift width={30} height={30} />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setIsLiveShare(true)}>
                <Share />
              </TouchableOpacity>
            </>
          )}
        </View>

        <LiveRequest
          isVisibleLiveRequest={isVisibleLiveRequest}
          setIsVisibleLiveRequest={setIsVisibleLiveRequest}
        />
        <HostModal
          visible={removeGuest}
          onClose={setRemoveGuest}
          modalHeading="Remove guest"
          modalText={`Are you sure you want to remove ${removeGuestId?.userName} from this Live broadcast?`}
          buttonText="Cancel"
          buttonText1="Remove"
          onPressButton={() => setRemoveGuest(false)}
          onPressButton1={() => removeUserGuest(removeGuestId?._id)}
        />
        <ViewRanking isVisible={isViewRanking} setIsVisible={setIsViewRanking} />
        <ShareLive
          isVisible={isLiveShare}
          setIsVisible={setIsLiveShare}
          channelName={channelName}
        />
        <GoliveModal
          visible={isGoLiveModal}
          onClose={() => setIsGoLiveModal(false)}
          modalHeading="End Live"
          modalText="Are you sure you want to end this Live broadcast?"
          buttonText="Cancel"
          buttonText1="End"
          onPressButton={() => setIsGoLiveModal(false)}
          onPressButton1={() => leave()}
        />
        <GoliveModal
          visible={joinLiveModal}
          onClose={() => setJoinLiveModal(false)}
          modalHeading="Join Live"
          modalText="Your followers will be notified that you are going live"
          singleButtonText="Send Request"
          onPressSingleButton={callRequestForCohost}
        />
        <RequestSentModal
          visible={requestSentModal}
          onClose={() => setRequestSentModal(false)}
          modalHeading="Request Sent"
          modalText="Your request has been sent."
          modalSubText="You will automatically join the live once your request is accepted."
          buttonText="RETURN"
          onPressButton={() => setRequestSentModal(false)}
        />
        <FoodProductModal
          foodData={foodeItem}
          visible={isFoodProductModal}
          setIsVisible={setIsFoodProductModal}
        />
        <BrowseItems
          isVisible={browseItemsModalVisible}
          setIsVisible={setBrowseItemsModalVisible}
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
        {isVisibleCardSheet && (
          <CardSheet
            isVisibleCardSheet={isVisibleCardSheet}
            setIsVisibleCardSheet={setIsVisibleCardSheet}
            onClose={onClose}
          />
        )}
        {isVisibleRechargeSheet && (
          <ReachargeSheet
            isVisibleRechargeSheet={isVisibleRechargeSheet}
            setIsVisibleRechargeSheet={setIsVisibleRechargeSheet}
          />
        )}
      </View>
    </>
  );
};

export default LiveScreen;

const getPermission = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, PermissionsAndroid.PERMISSIONS.CAMERA]);
    console.log('Camera permission:', granted[PermissionsAndroid.PERMISSIONS.CAMERA]);
    console.log('Audio permission:', granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO]);
    return (
      granted[PermissionsAndroid.PERMISSIONS.CAMERA] === 'granted' &&
      granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === 'granted'
    );
  }
  return true;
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
  containerImage: {
    position: 'relative',
  },
  staticImage: {
    width: 30,
    height: 30,
  },
  animatedImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
