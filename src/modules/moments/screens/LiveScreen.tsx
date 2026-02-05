import {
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
import { useMutation } from '@tanstack/react-query';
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
import { appId } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import { BrowseItems } from '../components/BrowseItems';
import SendFruit from '../components/SendFruit';
import { toast } from 'sonner-native';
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
import { goLiveApi } from '../../../services/golive/golive.api';
import RequestSentModal from '../components/RequestSentModal';
import { useDispatch, useSelector } from 'react-redux';
import socketService from '../../../services/client/Socket';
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
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';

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
  // const [first, setfirst] = useState(second)
  const tokenOfAgora = route?.params?.tokenOfAgora;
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
  const isJoinedRef = useRef(isJoined);
  isJoinedRef.current = isJoined;
  const didCleanupRef = useRef(false);
  const joinInFlightRef = useRef(false);
  const tokenRefreshInFlightRef = useRef(false);
  const latestAgoraTokenRef = useRef<string | undefined>(undefined);
  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  const dispatch = useDispatch();
  const otherUserId = () => {
    const activity = activityData?.activities?.find((item: any) => item?.type === 'create');
    return activity?.user?._id;
  };

  const { user }: any = useSelector(userSelector);
  const [followed, setFollowed] = useState<boolean>(false);
  const { data: followersPayload } = useUserFollowersQuery(user?._id, !!user?._id);
  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const agoraTokenMutation = useMutation({
    mutationFn: goLiveApi.agoraToken,
  });
  const removeCoHostMutation = useMutation({
    mutationFn: goLiveApi.removeCoHost,
  });

  const GOLIVE_SOCKETS_EVENTS = {
    CREATE_STREAM: 'create-stream',
    JOIN_STREAM: 'join-stream',
    LEAVE_STREAM: 'leave-stream',
    END_STREAM: 'end-stream',
    LIKE_STREAM: 'like-stream',
    ACTIVITIES: 'get-activities',
    SEND_COMMENT: 'send-comment',
    UPDATE_ORDER_STATUS: 'update-order-status',
    CANCEL_ORDER: 'cancel-order',
    COWRIES_STREAM: 'cowries-stream',
    GENERATE_TOKEN: 'generate-streamToken',
  };

  useEffect(() => {
    const users =
      followersPayload?.data?.users ?? followersPayload?.data?.data ?? followersPayload?.data ?? [];

    if (!Array.isArray(users) || !users.length) return;

    const updatedData = users.map((item: any) => ({ ...item, isInvited: false }));
    dispatch(setUserList(updatedData));
  }, [dispatch, followersPayload]);

  useEffect(() => {
    const otherUser = otherUserId();
    if (otherUser && user?.followersCount) {
      const isFollowed =
        user?.followers?.find((followerId: string) => followerId === otherUser) !== undefined;
      setFollowed(isFollowed);
    }
  }, [activityData]);
  const { channelName, streamToken } = useSelector((state: any) => state.goLive);

  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;

  // Initialize the engine when starting the App
  useEffect(() => {
    return () => {
      try {
        agoraEngineRef.current?.leaveChannel();
      } catch {}
      try {
        agoraEngineRef.current?.removeAllListeners();
      } catch {}
      try {
        agoraEngineRef.current?.release?.(true);
      } catch {}
      agoraEngineRef.current = undefined;
    };
  }, []);

  const destroyAgoraEngine = () => {
    try {
      agoraEngineRef.current?.leaveChannel();
    } catch {}
    try {
      agoraEngineRef.current?.removeAllListeners();
    } catch {}
    try {
      agoraEngineRef.current?.release?.(true);
    } catch {}
    agoraEngineRef.current = undefined;
  };

  const getRoleForToken = () => (isViewer ? 'subscriber' : 'publisher');

  const getEffectiveAgoraToken = () => {
    // Some flows pass token via route params, others store it in Redux.
    const candidate = tokenOfAgora ?? streamToken ?? undefined;
    return typeof candidate === 'string' && candidate.length ? candidate : undefined;
  };

  const renewAgoraToken = async () => {
    if (tokenRefreshInFlightRef.current) return;
    if (!channelName) return;
    tokenRefreshInFlightRef.current = true;
    try {
      const response = await agoraTokenMutation.mutateAsync({
        channelName,
        role: getRoleForToken(),
        userId: user?._id,
      });
      const newToken = response?.data?.token;
      if (typeof newToken === 'string' && newToken.length) {
        latestAgoraTokenRef.current = newToken;
        dispatch(setStreamToken(newToken));
        try {
          agoraEngineRef.current?.renewToken(newToken);
        } catch (e) {
          console.log('Error renewing Agora token:', e);
        }
      }
    } catch (e) {
      console.log('Failed to refresh Agora token:', e);
    } finally {
      tokenRefreshInFlightRef.current = false;
    }
  };

  const setupVideoSDKEngineAndJoin = async (token?: any) => {
    console.log(token, 'agoraToken');
    console.log('Setting up Agora SDK with token:', token ? 'Present' : 'Not present');
    await setupVideoSDKEngine(token);
  };

  const setupVideoSDKEngine = async (token?: any) => {
    try {
      // Create RtcEngine after checking and obtaining device permissions
      if (Platform.OS === 'android') {
        const granted = await getPermission();
        if (!granted) {
          toast.error('Camera/Microphone permission required');
          return;
        }
      }

      // Ensure we do not leak engines/listeners across retries
      destroyAgoraEngine();

      // Cleanup existing instance if present
      // if (agoraEngineRef.current) {
      //   agoraEngineRef.current.leaveChannel();
      //   agoraEngineRef.current.removeAllListeners();
      //   agoraEngineRef.current = undefined;
      // }

      // Create and initialize Agora engine
      agoraEngineRef.current = createAgoraRtcEngine();
      const agoraEngine = agoraEngineRef.current;

      agoraEngine.initialize({
        appId: appId,
      });

      agoraEngine.addListener('onJoinChannelSuccess', (connection, elapsed) => {
        console.log('🚀 ~ agoraEngine.addListener ~ elapsed:', elapsed);
        console.log('🚀 ~ agoraEngine.addListener ~ connection:', connection);
        console.log('JOIN CHANNEL SUCCESS EVENT FIRED!', connection);
        showMessage('Successfully joined the channel: ' + channelName);
        joinInFlightRef.current = false;

        // Enable video module for both roles (audience still needs to receive video)
        agoraEngine.enableVideo();

        if (isViewer) {
          // Audience should not publish local tracks
          agoraEngineRef.current?.muteLocalAudioStream(true);
          agoraEngineRef.current?.muteLocalVideoStream(true);
        } else {
          // Host: start with camera and mic on
          agoraEngineRef.current?.enableLocalVideo(true);
          agoraEngineRef.current?.muteLocalVideoStream(false);
          agoraEngineRef.current?.muteLocalAudioStream(false);
          setIsCameraEnabled(true);
          setisMicEnabled(true);
          // Configure video encoder for broadcasters only
          agoraEngine.setVideoEncoderConfiguration({
            dimensions: { width: 640, height: 360 },
            frameRate: 15,
            bitrate: 800,
            orientationMode: 0, // ORIENTATION_MODE_ADAPTIVE
          });
        }
        setIsJoined(true);
      });
      agoraEngine.addListener('onUserOffline', (connection, Uid) => {
        showMessage('Remote user ' + Uid + ' has left the channel');
        setRemoteUids((prev: any[]) => (Array.isArray(prev) ? prev.filter(u => u?.uid !== Uid) : []));
        setSelectedRemoteUser((prev: any) => (prev?.uid === Uid ? undefined : prev));
      });
      agoraEngine.addListener('onUserJoined', (connection, Uid) => {
        showMessage('Remote user ' + Uid + ' has joined');
        handleUserJoin(Uid);
      });
      agoraEngine.addListener('onError', (err, msg) => {
        console.log('Agora onError:', err, msg);
      });
      agoraEngine.addListener('onRequestToken', () => {
        void renewAgoraToken();
      });
      agoraEngine.addListener('onTokenPrivilegeWillExpire', () => {
        void renewAgoraToken();
      });

      // IMPORTANT: Register event handlers BEFORE joining the channel
      // agoraEngine.registerEventHandler({
      //   onJoinChannelSuccess: (connection, elapsed) => {
      //     console.log('JOIN CHANNEL SUCCESS EVENT FIRED!', connection);
      //     showMessage('Successfully joined the channel: ' + channelName);
      // // Enable video
      //     agoraEngine.enableVideo();

      //// Configure video encoder
      // agoraEngine.setVideoEncoderConfiguration({
      //   dimensions: { width: 640, height: 360 },
      //   frameRate: 15,
      //   bitrate: 800,
      //   orientationMode: 0, // ORIENTATION_MODE_ADAPTIVE
      // });
      //     setIsJoined(true);
      //   },
      //   onUserJoined: async (connection, Uid) => {
      //     console.log('Remote user joined:', Uid, 'Connection:', connection);
      //     showMessage('Remote user ' + Uid + ' has joined');
      //     handleUserJoin(Uid);
      //   },
      //   onUserOffline: (connection, Uid) => {
      //     console.log('Remote user offline:', Uid, 'Connection:', connection);
      //     showMessage('Remote user ' + Uid + ' has left the channel');
      //     setRemoteUids(0);
      //   },
      //   onError: (err, msg) => {
      //     console.log('Agora Error:', err, msg);
      //   },
      // });

      // Start preview if not viewer
      if (!isViewer) {
        console.log('Starting preview as broadcaster');
        agoraEngine.startPreview();
      }

      // Now join the channel
      join(token);

      return;
    } catch (e) {
      console.log('Error setting up Agora:', e);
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
  const join = async token => {
    try {
      if (!agoraEngineRef.current) {
        console.error('Agora engine not initialized');
        return;
      }

      const effectiveToken = token ?? getEffectiveAgoraToken();
      latestAgoraTokenRef.current = effectiveToken;
      if (!effectiveToken) {
        toast.error('Unable to join live', { description: 'Missing Agora token.' });
        return;
      }

      if (joinInFlightRef.current || isJoinedRef.current) return;
      joinInFlightRef.current = true;

      console.log(
        'Attempting to join channel:',
        channelName,
        'with token:',
        effectiveToken ? 'Yes' : 'No'
      );

      // Set the channel profile type
      agoraEngineRef.current.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);

      // Set client role based on isViewer
      const roleType = isViewer
        ? ClientRoleType.ClientRoleAudience
        : ClientRoleType.ClientRoleBroadcaster;

      console.log('Joining as:', isViewer ? 'Audience' : 'Broadcaster');

      // Join the channel with explicit error handling
      const res = agoraEngineRef.current.joinChannelWithUserAccount(
        effectiveToken,
        channelName,
        user?._id,
        {
          clientRoleType: roleType,
          audienceLatencyLevel: AudienceLatencyLevelType.AudienceLatencyLevelUltraLowLatency,
          publishCameraTrack: !isViewer,
          publishMicrophoneTrack: !isViewer,
          autoSubscribeAudio: true,
          autoSubscribeVideo: true,
        }
      );

      console.log('Join channel result:', res);
      if (res !== 0) {
        console.error('Failed to join channel with error code:', res);
        toast.error('Failed to join channel', { description: `Error code: ${res}` });
        joinInFlightRef.current = false;
      }
    } catch (e) {
      console.error('Error joining channel:', e);
      joinInFlightRef.current = false;
    }
  };

  const leave = async (opts?: { navigateBack?: boolean }) => {
    try {
      if (didCleanupRef.current) {
        if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
        return;
      }
      didCleanupRef.current = true;

      // If this is the host, end the stream
      socketService.emit(GOLIVE_SOCKETS_EVENTS.LEAVE_STREAM, {
        userId: user?._id,
        channelName: channelName,
      });

      try {
        agoraEngineRef.current?.leaveChannel();
      } catch {}
      try {
        agoraEngineRef.current?.removeAllListeners();
      } catch {}
      try {
        agoraEngineRef.current?.release?.(true);
      } catch {}
      agoraEngineRef.current = undefined;

      // Clear send request list in Redux
      const data: any = [];
      dispatch(setClearSendRequestList(data));

      // Reset state
      setRemoteUids([]);
      setSelectedRemoteUser(undefined);
      setIsJoined(false);
      showMessage('Left the channel');

      // Clean up all socket listeners for this screen
      cleanupSocketListeners();

      // Navigate back (fallback if server doesn't respond)
      if (opts?.navigateBack !== false) {
        if (navigation?.canGoBack?.()) navigation.goBack();
      }
    } catch (e) {
      console.log('Error leaving stream:', e);
      // Fallback - try to release engine and leave the screen
      destroyAgoraEngine();
      cleanupSocketListeners();
      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
    }
  };

  // Display message
  function showMessage(msg: string) {
    console.log('🚀 ~ showMessage ~ msg:', msg);
    toast.info(msg);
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
      const response: any = await removeCoHostMutation.mutateAsync({ channelName, cohostId }); // Correct key name is 'cohostId'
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
      console.log('callingcohost');
      socketService.emit('request-for-cohost', {
        channelName: channelName,
        userId: user?._id,
      });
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
    if (data) {
      setRequestSentModal(true);
      setJoinLiveModal(false);
    }
  };

  const handleJoinStream = async (data: any) => {
    try {
      if (isJoinedRef.current || joinInFlightRef.current) return;
      // handleUserToken(user)
      console.log('🚀 ~ handleJoinStream ~ data:', data, data?.user, isViewer, 'isViewer');
      if (!isViewer) {
        console.log('Valid token received, setting up Agora with token');
        const response = await agoraTokenMutation.mutateAsync({
          channelName: channelName,
          role: 'publisher',
          userId: user?._id,
        });
        setupVideoSDKEngineAndJoin(response?.data?.token);
        // Request initial activities and menu
        socketService.emit(GOLIVE_SOCKETS_EVENTS.ACTIVITIES, {
          channel: channelName,
        });
      }

      setDataFOrCohost(data);

      if (isViewer) {
        const token = getEffectiveAgoraToken();
        if (!token) {
          // As a fallback, fetch a viewer token if the navigation flow didn't provide it.
          const response = await agoraTokenMutation.mutateAsync({
            channelName: channelName,
            role: 'subscriber',
            userId: user?._id,
          });
          setupVideoSDKEngineAndJoin(response?.data?.token);
        } else {
          setupVideoSDKEngineAndJoin(token);
        }
        socketService.emit(GOLIVE_SOCKETS_EVENTS.ACTIVITIES, {
          channel: channelName,
        });

        // Request menu display
      }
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
    } catch (error) {
      console.log('🚀 ~ handleJoinStream ~ error:', error);
    }
  };
  const handleLeaveStream = (data: any) => {
    console.log(data, 'handleleaveStream');
    // Treat leave-stream as a signal that the stream is no longer available
    void leave({ navigateBack: true });
    setDataFOrCohost(data);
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
      void leave({ navigateBack: true });
    } else if (message === 'Stream left successfully' && data?.users?.includes(user?._id)) {
      try {
        void leave({ navigateBack: true });
      } catch (error) {
        console.error('Error leaving the channel:', error);
      }
    } else {
      void leave({ navigateBack: true });
    }
  };
  // const leaveStream = async () => {
  //   agoraEngineRef.current?.leaveChannel();
  //   console.log('🚀 ~ endStream ~ response:', response);
  //   if (response?.statusCode === 200) {
  //     navigation.goBack();
  //   }
  // };

  const handleAcceptRequest = (data: any) => {
    if (data) {
      socketService.emit(GOLIVE_SOCKETS_EVENTS.JOIN_STREAM, {
        channelName: channelName,
        userId: user?._id,
      });
    }
  };

  useEffect(() => {
    // Initial socket connection for the stream
    const initializeSocketConnection = () => {
      console.log('Initializing socket connection for channel:', channelName);

      // socketService.initializeSocket(user?.accessToken)
      // If user is creator of the stream, emit create-stream event

      socketService.emit(GOLIVE_SOCKETS_EVENTS.JOIN_STREAM, {
        channelName: channelName,
        userId: user?._id,
      });

      // Join stream regardless of user role
    };

    initializeSocketConnection();
    setupSocketListeners();
    // Cleanup function
    return () => {
      void leave({ navigateBack: false });
    };
  }, []);

  const setupSocketListeners = () => {
    // Stream creation and management events

    socketService.on(`${GOLIVE_SOCKETS_EVENTS.JOIN_STREAM}`, handleJoinStream);
    socketService.on(`${GOLIVE_SOCKETS_EVENTS.LEAVE_STREAM}`, handleLeaveStream);
    socketService.on(`${GOLIVE_SOCKETS_EVENTS.END_STREAM}`, handleEndStream);

    // Stream interaction events
    socketService.on(`${GOLIVE_SOCKETS_EVENTS.LIKE_STREAM}`, handleNewLikes);
    socketService.on(`${GOLIVE_SOCKETS_EVENTS.SEND_COMMENT}`, handleMyNewComments);
    socketService.on(`${GOLIVE_SOCKETS_EVENTS.ACTIVITIES}`, handleActivities);

    // Cowries (virtual currency) events
    socketService.on(`cowries-stream`, handleNewCowriesStream);

    // Co-host and request events
    socketService.on(`invite-for-cohost-${user?._id}`, handleInviteCohost);
    socketService.on(`request-for-cohost`, handleRequest);
    socketService.on('accept-request', handleAcceptRequest);
    // socketService.on(`generate-streamToken-${user?._id}`, handleUserToken);

    // Menu management events
  };

  // Cleanup all socket listeners
  const cleanupSocketListeners = () => {
    // Stream creation and management events

    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.JOIN_STREAM}`, handleJoinStream);
    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.LEAVE_STREAM}`, handleLeaveStream);
    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.END_STREAM}`, handleEndStream);

    // Stream interaction events
    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.LIKE_STREAM}`, handleNewLikes);
    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.SEND_COMMENT}`, handleMyNewComments);
    socketService.removeListener(`${GOLIVE_SOCKETS_EVENTS.ACTIVITIES}`, handleActivities);

    // Cowries (virtual currency) events
    socketService.removeListener(`cowries-stream`, handleNewCowriesStream);

    // Co-host and request events
    socketService.removeListener(`invite-for-cohost-${user?._id}`, handleInviteCohost);
    socketService.removeListener(`request-for-cohost`, handleRequest);
    socketService.removeListener('accept-request', handleAcceptRequest);
    // socketService.removeListener(`generate-streamToken-${user?._id}`, handleUserToken);

    // Menu management events
  };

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
    const targetUserId: any = otherUserId();
    if (!targetUserId) return;
    try {
      await toggleFollowAsync({ userId: targetUserId, followed });
      setFollowed(prev => !prev);
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };

  const switchCamera = (state: boolean) => {
    // Use enableLocalVideo to turn camera capture fully on/off (stops camera light when off).
    if (state) {
      agoraEngineRef.current?.enableLocalVideo(true);
      agoraEngineRef.current?.muteLocalVideoStream(false);
    } else {
      agoraEngineRef.current?.enableLocalVideo(false);
    }
    setIsCameraEnabled(state);
  };

  const switchMic = async (state: boolean) => {
    // Agora: mute(true) = mute, mute(false) = unmute. Our state = "enabled" so pass !state.
    agoraEngineRef.current?.muteLocalAudioStream(!state);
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
                    {isCameraEnabled ? (
                      <RtcSurfaceView canvas={{ uid: 0 }} style={styles.videoView} />
                    ) : (
                      <View style={[styles.videoView, { backgroundColor: 'black' }]} />
                    )}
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
                          } text-center`}
                        >
                          {item?.user?.userName}
                        </Text>
                        {/* )
                        );
                      })} */}
                      </View>
                      {isViewer && !followed ? (
                        <TouchableOpacity
                          onPress={followUnfollowUser}
                          className="bg-[#52C3FF] ml-[5.72px] rounded-[24px] py-[4px] px-[10px]"
                        >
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
                className="w-[34px] h-[34px] items-center justify-center rounded-full bg-[#ffffff3b]"
              >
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
                }}
              >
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
                      const joinedUid =
                        typeof joinedUser?.uid === 'number'
                          ? joinedUser.uid
                          : item?._id === user?._id
                            ? 0
                            : undefined;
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
                          className={`w-[76.08px] z-40 mt-2 h-[118.4px] rounded-[4px] justify-center items-center border border-gray-300`}
                        >
                          {dataForCohost?.host?._id === user?._id && item?._id !== user?._id && (
                            <TouchableOpacity
                              onPress={() => {
                                setRemoveGuest(true);
                                setRemoveGuestId(item);
                                console.log('remove', item, removeGuestId);
                              }}
                              className="w-[15.64px] h-[15.64px] z-50 justify-center items-center absolute left-0 -top-1 border-[1.17px] border-[#292D32] bg-[#D9D9D9] rounded-full"
                            >
                              <View className="w-[6.26px] border-[1.17px] border-[#292D32]" />
                            </TouchableOpacity>
                          )}
                          {typeof joinedUid === 'number' ? (
                            <React.Fragment key={joinedUid}>
                              <RtcSurfaceView
                                canvas={{ uid: joinedUid }}
                                className="h-full w-full"
                              />
                            </React.Fragment>
                          ) : (
                            <View className="h-full w-full bg-black" />
                          )}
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
                  ]}
                >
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
              onPress={() => (isViewer ? setJoinLiveModal(true) : setIsVisibleLiveRequest(true))}
            >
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
                    }}
                  >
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
                  }}
                >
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
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      PermissionsAndroid.PERMISSIONS.CAMERA,
    ]);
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
