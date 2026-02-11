import {
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  Pressable,
  ScrollView,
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
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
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
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import SendFruit from '../components/SendFruit';
import { CommentsBubble, ShopIcon } from '../../../../assets';
import Share from '../../../../assets/svg/Share.svg';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';
import Mic from '../../../../assets/svg/Mic.svg';
import Video from '../../../../assets/svg/VideoLive.svg';
import Inventory from '../../../../assets/svg/Inventory.svg';
import Sales from '../../../../assets/svg/Sales.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import SendIcon from '../../../../assets/svg/sendIcon.svg';
import HostModal from '../components/HostModal';
import { useDispatch, useSelector } from 'react-redux';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';
import socketService from '../../../services/client/Socket';
import { setClearSendRequestList, setStreamToken } from '../../../store/golive';
import Crown from '../../../../assets/svg/crown.svg';
import CowriesSmall from '../../../../assets/svg/CowriesSmall.svg';
import Union from '../../../../assets/svg/Union.svg';
import CommentsActivity from '../components/CommentsActivity';
import GiftActivity from '../components/GiftActivity';
import { SellBrowseModal } from '../components/SellBrowseModal';
import FollowCreatorPopup from '../components/FollowCreatorPopup';
import { toast } from 'sonner-native';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';
import {
  buildChannelPayload,
  buildCommentPayload,
  buildJoinStreamPayload,
  buildLikePayload,
  buildRemoveCohostPayload,
} from '../../../services/socket/live';
import {
  appendUniqueActivities,
  mergeActivityPayloadWithIncoming,
  normalizeActivityList,
  uniqueActivities,
} from '../helpers/activityHelpers';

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
  console.log(menuID, 'routeId');
  const tokenOfAgora = route?.params?.tokenOfAgora;
  const { data } = useRestaurantMenuQuery(menuID);
  const menus = data?.data?.products || [];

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
  const [isStreamEndedModal, setIsStreamEndedModal] = useState(false);
  const streamEndedRef = useRef(false);
  const [localUid, setLocalUid] = useState(uid); // Local user UID
  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);
  // const { isViewer }: any = params || {};activ
  const isSeller = true; //route params
  const [isViewer, setIsViewer] = useState(route?.params?.isViewer);
  //agora states
  const agoraEngineRef = useRef<IRtcEngine>(); // IRtcEngine instance
  const [isJoined, setIsJoined] = useState(false); // Whether the local user has joined the channel// Remote user UID
  const isJoinedRef = useRef(isJoined);
  isJoinedRef.current = isJoined;
  const didCleanupRef = useRef(false);
  const socketListenersCleanupRef = useRef<(() => void) | null>(null);
  const joinInFlightRef = useRef(false);
  const tokenRefreshInFlightRef = useRef(false);
  const latestAgoraTokenRef = useRef<string | undefined>(undefined);
  console.log('🚀 ~ SellLiveScreen ~ isJoined:', isJoined);
  const [remoteUids, setRemoteUids] = useState<any>([]); // Remote user UID
  const [selectedRemoteUser, setSelectedRemoteUser] = useState<any>();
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
  const [viewerCount, setViewerCount] = useState<number | null>(null);
  const [dataForCohost, setDataFOrCohost] = useState<any>([]);
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<string>('');
  console.log('🚀 ~ LiveScreen ~ isBackground:', isBackground);
  const { channelName, streamToken, streamId } = useSelector((state: any) => state.goLive);

  useEffect(() => {
    setViewerCount(null);
  }, [channelName]);
  const { user }: any = useSelector(userSelector);
  const { accessToken }: any = useSelector(userCommonInformationSelector);
  const dispatch = useDispatch();
  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;
  const lastTapRef = useRef(0);
  const DOUBLE_TAP_DELAY_MS = 280;
  const [followed, setFollowed] = useState<boolean>(false);
  const [showFollowPopup, setShowFollowPopup] = useState<boolean>(false);
  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const agoraTokenMutation = useAgoraTokenMutation();
  const [allMenus, setAllMenus] = useState([]);
  const [hightlightMenu, setHightlightMenu] = useState([]);
  const [cowriesData, setCowriesData] = useState<any>(null);
  const [hostId, setHostId] = useState<any>(null);
  const hostIdRef = useRef<any>(null);
  const [showMenu, setShowMenu] = useState<any>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [highlightMenuId, setHighlightMenuId] = useState<string | null>(null);
  const [highlightedItem, setHighlightedItem] = useState<any>(null);
  const [isMicEnabled, setisMicEnabled] = useState(true);
  const [isCameraEnabled, setIsCameraEnabled] = useState(true);
  const [remoteVideoMutedMap, setRemoteVideoMutedMap] = useState<Record<number, boolean>>({});
  const [remoteAudioMutedMap, setRemoteAudioMutedMap] = useState<Record<number, boolean>>({});
  // Added state to track remote user connection
  const [remoteUserConnected, setRemoteUserConnected] = useState(false);
  console.log('🚀 ~ SellLiveScreen ~ hightlightMenu:', hightlightMenu);

  // Initialize the engine when starting the App
  useEffect(() => {
    // if(!isJoined){
    // }else{
    //    setTimeout(() => {
    //       join();
    //     }, 3000);
    // }
    return () => {};
  }, []);

  const setupVideoSDKEngineAndJoin = async (token?: any) => {
    console.log(token, 'agoraToken');
    console.log('Setting up Agora SDK with token:', token ? 'Present' : 'Not present');
    await setupVideoSDKEngine(token);
    // setTimeout(() => {
    //   setupVideoSDKEngine(token);
    // }, 10000);
  };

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
    setRemoteVideoMutedMap({});
    setRemoteAudioMutedMap({});
  };

  const getRoleForToken = () => (isViewer ? 'subscriber' : 'publisher');

  const getEffectiveAgoraToken = () => {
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
        showMessage('You are now live!');
        agoraEngine.enableVideo();
        joinInFlightRef.current = false;

        if (isViewer) {
          agoraEngineRef.current?.muteLocalAudioStream(true);
          agoraEngineRef.current?.muteLocalVideoStream(true);
        } else {
          // Host: start with camera and mic on
          agoraEngineRef.current?.enableLocalVideo(true);
          agoraEngineRef.current?.muteLocalVideoStream(false);
          agoraEngineRef.current?.muteLocalAudioStream(false);
          setisMicEnabled(true);
          setIsCameraEnabled(true);
        }
        // Configure video encoder
        agoraEngine.setVideoEncoderConfiguration({
          dimensions: { width: 640, height: 360 },
          frameRate: 15,
          bitrate: 800,
          orientationMode: 0, // ORIENTATION_MODE_ADAPTIVE
        });
        setIsJoined(true);
      });
      agoraEngine.addListener('onUserOffline', (connection, Uid) => {
        const offlineUser = agoraEngineRef.current?.getUserInfoByUid(Uid);
        const offlineAccount = offlineUser?.userAccount;

        setRemoteUids((prev: any[]) =>
          Array.isArray(prev) ? prev.filter(u => u?.uid !== Uid) : []
        );
        setSelectedRemoteUser((prev: any) => (prev?.uid === Uid ? undefined : prev));
        setRemoteVideoMutedMap((prev: Record<number, boolean>) => {
          if (!Object.prototype.hasOwnProperty.call(prev, Uid)) return prev;
          const next = { ...prev };
          delete next[Uid];
          return next;
        });
        setRemoteAudioMutedMap((prev: Record<number, boolean>) => {
          if (!Object.prototype.hasOwnProperty.call(prev, Uid)) return prev;
          const next = { ...prev };
          delete next[Uid];
          return next;
        });

        if (offlineAccount) {
          setDataFOrCohost((prev: any) => {
            if (!prev) return prev;
            return {
              ...prev,
              cohost: (prev.cohost || []).filter((ch: any) => ch?.user?._id !== offlineAccount),
            };
          });
        }
      });
      agoraEngine.addListener('onUserJoined', (connection, Uid) => {
        // showMessage('A user has joined the live');
        handleUserJoin(Uid);
      });
      agoraEngine.addListener('onUserMuteVideo', (connection, Uid, muted) => {
        setRemoteVideoMutedMap((prev: Record<number, boolean>) => ({
          ...prev,
          [Uid]: Boolean(muted),
        }));
      });
      agoraEngine.addListener('onUserMuteAudio', (connection, Uid, muted) => {
        setRemoteAudioMutedMap((prev: Record<number, boolean>) => ({
          ...prev,
          [Uid]: Boolean(muted),
        }));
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

  // Define the leave method called after clicking the leave channel button
  const leave = async (opts?: { navigateBack?: boolean; resetToFeed?: boolean }) => {
    console.log('leaveEntered');
    const resetToFeedHome = () => {
      const resetAction = CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'BottomTabs',
            params: {
              screen: 'FeedStack',
              params: { screen: 'Feed' },
            },
          },
        ],
      });

      let navRef: any = navigation;
      while (navRef?.getParent?.()) {
        navRef = navRef.getParent();
      }
      navRef?.dispatch?.(resetAction);
    };

    try {
      if (didCleanupRef.current) {
        if (opts?.resetToFeed) {
          resetToFeedHome();
          return;
        }
        if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
        return;
      }
      didCleanupRef.current = true;

      // If this is the host, end the stream
      socketService.emit(SOCKET_EVENTS.LEAVE_STREAM, {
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
      setRemoteVideoMutedMap({});
      setRemoteAudioMutedMap({});
      setIsJoined(false);
      showMessage('You have left the live');

      // Navigate back
      cleanupSocketListeners();
      if (opts?.resetToFeed) {
        resetToFeedHome();
        return;
      }
      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
    } catch (e) {
      console.log('Error leaving stream:', e);
      // Fallback - try to leave again in case of error
      destroyAgoraEngine();
      cleanupSocketListeners();
      if (opts?.resetToFeed) {
        resetToFeedHome();
        return;
      }
      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
    }
  };

  // Display message
  function showMessage(msg: string) {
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
    // Save the value to the state or perform any other actions needed
    console.log('Text input value:');
  };

  const commentsReply = (reply: any) => {
    console.log('🚀 ~ commentsReply ~ reply:', reply);
    setCommentReply(reply);
    setInputFocus(true); // Ensure input is focused when replying
    inputRef.current?.focus();
  };

  const removeUserGuest = (cohostId: string) => {
    console.log('removeUserGuest ~ cohostId:', cohostId, channelName);
    socketService.emit(
      SOCKET_EVENTS.REMOVE_COHOST,
      buildRemoveCohostPayload(channelName, user?._id, cohostId)
    );
    setRemoveGuest(false);
  };

  const handleRemoveCohost = (data: any) => {
    console.log('handleRemoveCohost ~ data:', data);
    const removedId = data?.coHostId || data?.cohostId || data?.userId;
    if (!removedId) return;

    setDataFOrCohost((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        cohost: (prev.cohost || []).filter(
          (ch: any) => ch?.user?._id !== removedId && ch?._id !== removedId
        ),
      };
    });

    setRemoteUids((prev: any[]) => prev.filter((r: any) => r?.userAccount !== removedId));

    setSelectedRemoteUser((prev: any) => (prev?.userAccount === removedId ? null : prev));
  };

  useEffect(() => {
    // displayAllMenu();
  }, []);

  // useEffect(() => {
  //   if (isViewer) {
  //     // socketService.on(`generate-streamToken-${user?._id}`, handleUserToken);
  //   }
  //   socketService.on(`endstreamIO-${channelName}`, handleEndStream);
  // }, []);

  const handleMyNewComments = (newComment: string) => {
    // console.log('🚀 ~ handleMyNewComments ~ newComment:', newComment);
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [newComment]));
  };

  useEffect(() => {
    // This effect will run whenever highlightMenuId or allMenus changes
    const menuAlreadyHighlighted = allMenus.find(menu => menu?.isHighlighted);
    if (highlightMenuId && allMenus && allMenus.length > 0) {
      const highlightedItem = allMenus.find(menu => menu._id === highlightMenuId);
      setHighlightedItem(highlightedItem || null);
    } else if (menuAlreadyHighlighted) {
      const highlightedItem = allMenus.find(menu => menu?.isHighlighted);
      setHighlightedItem(highlightedItem);
    } else {
      setHighlightedItem(null);
    }
  }, [highlightMenuId, allMenus]);

  const handleActivities = (activity: any) => {
    console.log('🚀 ~ handleActivities ~ activity:', activity);
    const payloadChannelName = activity?.channelName ?? activity?.channel;
    if (payloadChannelName && channelName && payloadChannelName !== channelName) {
      return;
    }

    const incomingActivities = normalizeActivityList(activity);
    const receivedActivityArray = Array.isArray(activity?.activities) || Array.isArray(activity);

    if (receivedActivityArray) {
      const nextActivities = uniqueActivities(incomingActivities);
      const nextPayload = Array.isArray(activity)
        ? { activities: nextActivities }
        : { ...activity, activities: nextActivities };
      setActivityData(nextPayload);
      setMyAllActivityData(nextActivities);
      return;
    }

    if (!incomingActivities.length) {
      return;
    }

    setActivityData((prev: any) => mergeActivityPayloadWithIncoming(prev, incomingActivities));
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, incomingActivities));
  };

  const handleViewersCount = (payload: any) => {
    console.log('get-viewers-count response:', payload);
    const payloadChannelName = payload?.channelName ?? payload?.channel;
    if (payloadChannelName && channelName && payloadChannelName !== channelName) {
      return;
    }

    const nextViewerCount = Number(payload?.viewerCount);
    if (!Number.isFinite(nextViewerCount)) {
      return;
    }

    setViewerCount(Math.max(0, nextViewerCount));
  };

  const handleNewLikes = (newLikes: any) => {
    console.log('[like-stream][listen][SellLiveScreen]', {
      channelName,
      likeCount: newLikes?.likeCount,
      payload: newLikes,
    });
    setLikeCount(newLikes?.likeCount);
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [newLikes]));
  };

  const handleNewCowriesStream = (cowries: any) => {
    // console.log('🚀 ~ handleCowriesStream ~ cowries:', cowries);
    setCowriesCount(cowries?.cowriesCount);
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [cowries]));
    console.log('🚀 ~ handleNewCowriesStream ~ cowries?.cowriesCount:', cowries);
  };

  const handleInviteCohost = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };

  const handleRequest = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
  };

  const getAllMenu = (data: any) => {
    console.log(data, 'menuData');
    console.log(data?.menuItems?.products, 'MenuItem');
    console.log(data?.menuItems?.products?.variants);
    setAllMenus(data?.menuItems?.products);
  };

  const removeMenu = id => {
    if (!id) return;

    const menuData = {
      channel: channelName,
      menuId: id,
      page: 1,
      limit: 10,
    };
    socketService.emit(SOCKET_EVENTS.REMOVE_MENU, menuData);
  };

  const highlightMenu = id => {
    console.log('🚀 ~ highlightMenu ~ id:', id);
    if (!id) return;

    const menuData = {
      channel: channelName,
      menuId: id,
    };
    socketService.emit(SOCKET_EVENTS.HIGHLIGHT_MENU, menuData);
  };

  const listenRemoveMenu = (data: any) => {
    console.log('🚀 ~ listenRemoveMenu ~ data:', data);
    setAllMenus(data?.menu?.products);
  };

  const listenAddMenu = (data: any) => {
    console.log('🚀 ~ listenAddMenu ~ data:', data);
    setAllMenus(data?.menu?.products);
  };
  const listenHighlightMenu = data => {
    console.log('🚀 ~ listenHighlightMenu ~ data:', data);
    if (data?.menu) {
      setHighlightMenuId(data?.menu?._id);
    }
  };

  const handleOrderStatusUpdate = data => {
    console.log('🚀 ~ handleOrderStatusUpdate ~ data:', data);
    setHighlightMenuId(data?.menu);
    // Implementation to update UI based on order status changes
    // Could show a toast notification or update an orders list
  };

  const handleOrderCancellation = data => {
    console.log('🚀 ~ handleOrderCancellation ~ data:', data);
    // Implementation to handle order cancellation
    // Could show a toast notification or update an orders list
  };

  // Improved implementations of existing handlers

  // Handle stream creation
  // const handleCreateStream = async(data) => {
  //   console.log('🚀 ~ handleCreateStream ~ data:', data);
  //   const payload = {
  //     channelName,
  //     role: 'publisher',
  //   };
  //   console.log(response, 'agora')
  //   dispatch(setStreamToken(response?.data));
  //   setupVideoSDKEngineAndJoin(response?.data);
  //   // Update UI to reflect stream creation status
  //   if (data?.type === 'create') {
  //     // Stream successfully created
  //     setActivityData([...activityData,response?.data]);
  //     setIsJoined(true);
  //   }
  // };

  const handleEndStream = (data: any) => {
    console.log('🚀 ~ handleEndStream ~ Stream ended, ', data);

    if (isViewer) {
      streamEndedRef.current = true;
      setIsStreamEndedModal(true);
      return;
    }

    void leave({ navigateBack: true, resetToFeed: !isViewer });
  };

  const handleJoinStream = async (data: any) => {
    console.log('🚀 ~ handleJoinStream ~ data:', data);
    try {
      // --- Always normalize & update stream data (cohost list, cowries, etc.) ---
      const userMap: Record<string, any> = {};
      (data.activities || []).forEach((a: any) => {
        if (a?.user?._id) userMap[a.user._id] = a.user;
      });

      const host = userMap[data.createdBy] || { _id: data.createdBy };

      const seenCohostIds = new Set<string>();
      const cohost = (data.coHosts || []).reduce((acc: any[], ch: any) => {
        const uid = ch.user;
        if (!uid || seenCohostIds.has(uid)) return acc;
        seenCohostIds.add(uid);
        acc.push({ ...ch, user: userMap[uid] || { _id: uid } });
        return acc;
      }, []);

      const users = (data.activities || [])
        .filter((a: any) => a.type === 'join' && a.user?._id)
        .map((a: any) => a.user);

      const parsedViewerCount = Number(data?.viewerCount);
      if (Number.isFinite(parsedViewerCount)) {
        setViewerCount(Math.max(0, parsedViewerCount));
      } else {
        setViewerCount(users.length);
      }

      setDataFOrCohost({ ...data, host, cohost, users });
      setFollowed(data?.isFollows ?? false);

      // Show follow popup for viewers who don't follow the host
      if (isViewer && data?.isFollows === false) {
        setShowFollowPopup(true);
      }

      const cowriesMap: Record<string, number> = {};
      if (data?.createdBy) {
        cowriesMap[data.createdBy] = data.cowriesCount || 0;
      }
      (data?.coHosts || []).forEach((ch: any) => {
        if (ch?.user) {
          cowriesMap[ch.user] = ch.cowriesCount ?? 0;
        }
      });

      console.log('Cowries count mapping:', cowriesMap);
      console.log('data', data);
      setHostId(data?.createdBy);
      hostIdRef.current = data?.createdBy;
      setCowriesData(cowriesMap);

      // --- Skip Agora setup if already joined (e.g. data update after becoming cohost) ---
      if (isJoinedRef.current || joinInFlightRef.current) return;

      if (!isViewer) {
        console.log('Valid token received, setting up Agora with token');
        const response = await agoraTokenMutation.mutateAsync({
          channelName: channelName,
          role: 'publisher',
          userId: user?._id,
        });
        setupVideoSDKEngineAndJoin(response?.data?.token);
        socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));
        socketService.emit(SOCKET_EVENTS.DISPLAY_MENU, buildChannelPayload(channelName));
      }

      if (isViewer) {
        const token = getEffectiveAgoraToken();
        if (!token) {
          const response = await agoraTokenMutation.mutateAsync({
            channelName: channelName,
            role: 'subscriber',
            userId: user?._id,
          });
          setupVideoSDKEngineAndJoin(response?.data?.token);
        } else {
          setupVideoSDKEngineAndJoin(token);
        }
        socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));
        socketService.emit(SOCKET_EVENTS.DISPLAY_MENU, buildChannelPayload(channelName));
      }
    } catch (error) {
      console.log('🚀 ~ handleJoinStream ~ error:', error);
    }
  };

  const handleLeaveStream = (data: any) => {
    console.log(data, 'handleleaveStream');

    // Normalize data the same way handleJoinStream does
    const userMap: Record<string, any> = {};
    (data?.activities || []).forEach((a: any) => {
      if (a?.user?._id) userMap[a.user._id] = a.user;
    });
    const host = userMap[data?.createdBy] || { _id: data?.createdBy };
    const seenCohostIds = new Set<string>();
    const cohost = (data?.coHosts || []).reduce((acc: any[], ch: any) => {
      const uid = ch.user;
      if (!uid || seenCohostIds.has(uid)) return acc;
      seenCohostIds.add(uid);
      acc.push({ ...ch, user: userMap[uid] || { _id: uid } });
      return acc;
    }, []);
    const users = (data?.activities || [])
      .filter((a: any) => a.type === 'join' && a.user?._id)
      .map((a: any) => a.user);

    const parsedViewerCount = Number(data?.viewerCount);
    if (Number.isFinite(parsedViewerCount)) {
      setViewerCount(Math.max(0, parsedViewerCount));
    } else {
      setViewerCount(users.length);
    }

    setDataFOrCohost({ ...data, host, cohost, users });

    if (isViewer && !streamEndedRef.current) {
      streamEndedRef.current = true;
      setIsStreamEndedModal(true);
      return;
    }

    void leave({ navigateBack: true, resetToFeed: !isViewer });
  };

  const handleCowriesStream = (gift: any) => {
    const socketData = {
      userId: user?._id,
      channel: channelName,
      gift,
      hostId: hostId,
    };
    console.log('🚀 ~ handleCowriesStream ~ socketData:', socketData);
    socketService.emit(SOCKET_EVENTS.COWRIES_STREAM, socketData);
  };

  console.log(channelName, 'channelName');
  console.log(streamId, 'streamId');
  console.log(user?._id, 'UserId');
  const setupSocketListeners = () => {
    cleanupSocketListeners();

    socketListenersCleanupRef.current = socketService.subscribeMany([
      { event: SOCKET_EVENTS.JOIN_STREAM, handler: handleJoinStream },
      { event: SOCKET_EVENTS.LEAVE_STREAM, handler: handleLeaveStream },
      { event: SOCKET_EVENTS.END_STREAM, handler: handleEndStream },
      { event: SOCKET_EVENTS.LIKE_STREAM, handler: handleNewLikes },
      { event: socketEvent.likeStreamForChannel(channelName), handler: handleNewLikes },
      { event: SOCKET_EVENTS.SEND_COMMENT, handler: handleMyNewComments },
      { event: SOCKET_EVENTS.GET_ACTIVITIES, handler: handleActivities },
      { event: SOCKET_EVENTS.GET_VIEWERS_COUNT, handler: handleViewersCount },
      { event: SOCKET_EVENTS.COWRIES_STREAM, handler: handleNewCowriesStream },
      { event: socketEvent.inviteForCohost(user?._id), handler: handleInviteCohost },
      { event: socketEvent.requestForCohost(user?._id), handler: handleRequest },
      // { event: socketEvent.streamTokenForUser(user?._id), handler: handleUserToken },
      { event: SOCKET_EVENTS.DISPLAY_MENU, handler: getAllMenu },
      { event: socketEvent.removeMenuForChannel(channelName), handler: listenRemoveMenu },
      { event: socketEvent.addMenuForChannel(channelName), handler: listenAddMenu },
      { event: socketEvent.highlightMenuForChannel(channelName), handler: listenHighlightMenu },
      { event: socketEvent.updateOrderStatusForUser(user?._id), handler: handleOrderStatusUpdate },
      { event: socketEvent.cancelOrderForUser(user?._id), handler: handleOrderCancellation },
      { event: SOCKET_EVENTS.REMOVE_COHOST, handler: handleRemoveCohost },
    ]);
  };

  // Cleanup all socket listeners
  const cleanupSocketListeners = () => {
    socketListenersCleanupRef.current?.();
    socketListenersCleanupRef.current = null;
  };

  useEffect(() => {
    // Initial socket connection for the stream
    const initializeSocketConnection = () => {
      console.log('Initializing socket connection for channel:', channelName);

      // socketService.initializeSocket(user?.accessToken)
      // If user is creator of the stream, emit create-stream event
      console.log('join stream emit', channelName, user?._id);
      socketService.emit(SOCKET_EVENTS.JOIN_STREAM, buildJoinStreamPayload(channelName, user?._id));

      // Join stream regardless of user role
    };

    initializeSocketConnection();
    setupSocketListeners();
    // Cleanup function
    return () => {
      // Emit leave-stream when component unmounts
      void leave({ navigateBack: false });
    };
  }, []);

  useEffect(() => {
    if (!channelName) return;
    socketService.emit(SOCKET_EVENTS.GET_VIEWERS_COUNT, {
      channel: channelName,
      channelName,
    });
  }, [isViewer, channelName]);

  const handleLike = () => {
    if (isLiked) return; // Prevent spam clicking

    const likeData = buildLikePayload(user?._id, channelName);

    console.log('🚀 ~ handleLike ~ likeData:', likeData);
    socketService.emit(SOCKET_EVENTS.LIKE_STREAM, likeData);
    socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));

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

  const handleStreamTap = () => {
    if (!isViewer || !isJoined || !channelName || !user?._id) return;

    const now = Date.now();
    if (now - lastTapRef.current <= DOUBLE_TAP_DELAY_MS) {
      lastTapRef.current = 0;
      handleLike();
      return;
    }

    lastTapRef.current = now;
  };

  const handleComments = () => {
    if (!handleInput.trim()) return; // Prevent empty comments

    const socketData = buildCommentPayload(user?._id, channelName, handleInput);

    console.log('🚀 ~ handleComments ~ socketData:', socketData);
    socketService.emit(SOCKET_EVENTS.SEND_COMMENT, socketData);
    socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));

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

  const followUnfollowUser = async () => {
    const targetUserId: any = otherUserId();
    if (!targetUserId) return;
    try {
      await toggleFollowAsync({ userId: targetUserId, followed });
      setFollowed(prev => !prev);
      setShowFollowPopup(false);
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };
  const switchMic = async (state: boolean) => {
    // Agora: mute(true) = mute, mute(false) = unmute. Our state = "enabled" so pass !state.
    agoraEngineRef.current?.muteLocalAudioStream(!state);
    setisMicEnabled(state);
  };

  const switchCamera = (state: boolean) => {
    // Use enableLocalVideo to turn camera capture fully on/off (stops camera light when off).
    // When on: enable capture + publish. When off: stop capture entirely (resource-efficient).
    if (state) {
      agoraEngineRef.current?.enableLocalVideo(true);
      agoraEngineRef.current?.muteLocalVideoStream(false);
    } else {
      agoraEngineRef.current?.enableLocalVideo(false);
    }
    setIsCameraEnabled(state);
  };

  const isMainRemoteCameraOff =
    !!selectedRemoteUser?.uid && Boolean(remoteVideoMutedMap[selectedRemoteUser.uid]);
  const showMainCameraOffOverlay =
    isJoined &&
    ((selectedRemoteUser ? isMainRemoteCameraOff : false) ||
      (!selectedRemoteUser && !isViewer && !isCameraEnabled));
  const isMainRemoteMuted =
    !!selectedRemoteUser?.uid && Boolean(remoteAudioMutedMap[selectedRemoteUser.uid]);
  const showMainMutedBadge =
    isJoined &&
    ((selectedRemoteUser ? isMainRemoteMuted : false) ||
      (!selectedRemoteUser && !isViewer && !isMicEnabled));
  const fallbackViewerCount =
    (dataForCohost?.users?.length || 0) + (dataForCohost?.cohost?.length || 0);
  const liveViewerCount = viewerCount ?? fallbackViewerCount;
  return (
    <ImageBackground
      className="flex-1 bg-black h-full w-full"
      style={isBackground ? { backgroundColor: isBackground } : { backgroundColor: 'transparent' }}
      source={isBackground && require('../../../../assets/images/user-join.png')}
    >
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
      {showMainCameraOffOverlay && (
        <View pointerEvents="none" style={styles.cameraOffOverlay}>
          <Ionicons name="videocam-off" color="#FFFFFF" size={48} />
          <Text style={styles.cameraOffText}>Camera off</Text>
        </View>
      )}
      {showMainMutedBadge && (
        <View pointerEvents="none" style={styles.audioMutedBadge}>
          <Ionicons name="mic-off" color="#FFFFFF" size={16} />
          <Text style={styles.audioMutedText}>Muted</Text>
        </View>
      )}
      <Pressable style={StyleSheet.absoluteFillObject} onPress={handleStreamTap} />
      <View className="py-8 px-5 flex-1" pointerEvents="box-none">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-4">
            <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
              {activityData?.activities?.map((item: any) => {
                console.log(item, 'ActivityData');
                return (
                  item?.type === 'create' && (
                    <>
                      <View>
                        <Image
                          source={{ uri: item?.user?.photo }}
                          className="w-[29.28px] h-[29.28px] rounded-full"
                        />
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
            {isViewer && <ShoppingBag />}
          </View>
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center gap-1">
              {[...(dataForCohost?.users || []), ...(dataForCohost?.cohost || [])]
                ?.slice(0, 2)
                ?.map((item: any) => {
                  const photoUri = item?.user?.photo || item?.photo;
                  return (
                    <Image
                      key={item?._id || item?.user?._id}
                      source={{ uri: photoUri }}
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
              <Text className="text-white">{liveViewerCount}</Text>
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
              }}
            >
              <AntDesign name="heart" color="red" size={80} />
            </Animated.View>
          )}
          {/* Co-host thumbnails on the right */}
          {dataForCohost?.cohost?.length > 0 && (
            <View className="w-full absolute top-0">
              <ScrollView contentContainerStyle={{ alignItems: 'flex-end' }}>
                <FlatList
                  data={[dataForCohost.host]
                    .concat(dataForCohost.cohost?.map((cohost: any) => cohost.user) || [])
                    .filter((item: any) => {
                      const mainViewUserId = selectedRemoteUser
                        ? selectedRemoteUser.userAccount
                        : user?._id;
                      return item?._id !== mainViewUserId;
                    })}
                  keyExtractor={item => item?._id}
                  extraData={selectedRemoteUser}
                  renderItem={({ item }) => {
                    const remoteEntry = remoteUids?.find((r: any) => r?.userAccount === item?._id);
                    const joinedUid =
                      item?._id === user?._id
                        ? 0
                        : typeof remoteEntry?.uid === 'number'
                        ? remoteEntry.uid
                        : undefined;
                    const cowriesCount = cowriesData ? cowriesData[item?._id] || 0 : 0;
                    const isTileCameraOff =
                      item?._id === user?._id
                        ? !isCameraEnabled
                        : typeof joinedUid === 'number' && Boolean(remoteVideoMutedMap[joinedUid]);
                    const isTileMuted =
                      item?._id === user?._id
                        ? !isMicEnabled
                        : typeof joinedUid === 'number' && Boolean(remoteAudioMutedMap[joinedUid]);
                    return (
                      <TouchableOpacity
                        onPress={() => {
                          if (item?._id === user?._id) {
                            setSelectedRemoteUser(undefined);
                          } else if (remoteEntry) {
                            setSelectedRemoteUser(remoteEntry);
                          }
                          setHostId(item?._id);
                        }}
                        style={{
                          width: 76,
                          height: 118,
                          borderRadius: 4,
                          overflow: 'hidden',
                          marginTop: 8,
                          borderWidth: 1,
                          borderColor: '#9CA3AF',
                        }}
                      >
                        {dataForCohost?.host?._id === user?._id && item?._id !== user?._id && (
                          <TouchableOpacity
                            onPress={() => {
                              setRemoveGuest(true);
                              setRemoveGuestId(item);
                            }}
                            className="w-[15.64px] h-[15.64px] z-50 justify-center items-center absolute left-0 -top-1 border-[1.17px] border-[#292D32] bg-[#D9D9D9] rounded-full"
                          >
                            <View className="w-[6.26px] border-[1.17px] border-[#292D32]" />
                          </TouchableOpacity>
                        )}
                        {typeof joinedUid === 'number' ? (
                          <RtcSurfaceView
                            canvas={{ uid: joinedUid }}
                            style={{ width: 76, height: 118 }}
                          />
                        ) : (
                          <View style={{ width: 76, height: 118, backgroundColor: 'black' }} />
                        )}
                        {isTileCameraOff && (
                          <View pointerEvents="none" style={styles.cameraOffTileOverlay}>
                            <Ionicons name="videocam-off" color="#FFFFFF" size={18} />
                          </View>
                        )}
                        {isTileMuted && (
                          <View pointerEvents="none" style={styles.tileMicMutedBadge}>
                            <Ionicons name="mic-off" color="#FFFFFF" size={12} />
                          </View>
                        )}
                        <View
                          className="flex-row items-center absolute bottom-1"
                          style={{ zIndex: 10 }}
                        >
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
          {isSeller && (
            <ProductsVerticalList
              setIsFoodProductModal={setIsFoodProductModal}
              foodItem={allMenus}
              inputFocus={inputFocus}
              isSeller={isSeller}
              btnText={isViewer ? 'Items' : 'Inventory'}
              highlightMenu={hightlightMenu}
              isViewer={isViewer}
              navigation={navigation}
              highlightedItem={highlightedItem}
              chanelName={channelName}
              hostId={hostId}
            />
          )}
          {/* add comment message ui  */}
          <View style={styles.commentsFeedContainer}>
            {myAllActivityData && (
              <FlatList
                style={{ width: SCREEN_WIDTH * (2 / 3) }}
                data={myAllActivityData}
                maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
                keyExtractor={(item: any, index) =>
                  `${
                    item?.id ?? item?._id ?? item?.createdAt ?? item?.timestamp ?? 'activity'
                  }-${index}`
                }
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  return item?.type === 'comment' ? (
                    <Comments item={item} commentsReply={commentsReply} />
                  ) : item.type === 'like' || item?.type === 'buy' ? (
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
                }}
              >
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
              if (!!state) {
                highlightMenuId
                  ? navigation.navigate('ProductDetailsModal', {
                      productId: highlightMenuId,
                      channelName,
                      liveSellerId: hostId,
                    })
                  : toast.error('No Item is displaying');
              }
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
            <>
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
            </>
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
          leave({ resetToFeed: true });
        }}
        buttonColor1="#FF3B30"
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

      <SendFruit
        isVisibleSendFruit={isVisibleSendFruit}
        setIsVisibleSendFruit={setIsVisibleSendFruit}
        cowriesValue={cowriesCount ? cowriesCount : 0}
        handleCowriesStream={handleCowriesStream}
      />

      <GoliveModal
        visible={isStreamEndedModal}
        onClose={() => setIsStreamEndedModal(false)}
        modalHeading="Stream Ended"
        modalText="The host has ended this live broadcast"
        singleButtonText="OK"
        onPressSingleButton={() => {
          setIsStreamEndedModal(false);
          void leave({ navigateBack: true });
        }}
      />

      {/* Follow Creator Popup - shown to viewers who don't follow the host */}
      <FollowCreatorPopup
        visible={showFollowPopup && isViewer && !followed}
        hostName={dataForCohost?.host?.userName}
        hostPhoto={dataForCohost?.host?.photo}
        onFollow={followUnfollowUser}
        onClose={() => setShowFollowPopup(false)}
      />
    </ImageBackground>
  );
};

export default SellLiveScreen;

const styles = StyleSheet.create({
  videoView: { width: sW, height: sH, position: 'absolute' },
  cameraOffOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  cameraOffText: {
    marginTop: 8,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  audioMutedBadge: {
    position: 'absolute',
    top: 90,
    right: 16,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  audioMutedText: {
    marginLeft: 4,
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  cameraOffTileOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  tileMicMutedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    zIndex: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  commentsFeedContainer: {
    position: 'absolute',
    left: 0,
    bottom: 8,
    width: SCREEN_WIDTH * (2 / 3),
    maxHeight: '45%',
  },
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
  foodItem,
  setIsFoodProductModal,
  btnText,
  highlightedItem,
  isViewer,
  navigation,
  chanelName,
  hostId,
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
        onPress={() => {
          if (isViewer) {
            console.log('clicked item id:', item?._id);
            console.log('channel name:', chanelName);
            navigation.navigate('ProductDetailsModal', {
              productId: item?._id,
              channelName: chanelName,
              liveSellerId: hostId,
            });
          } else {
            setIsFoodProductModal(true);
          }
        }}
        style={{
          ...styles.itemContainer,
          ...(isDiplay && { borderWidth: 4, borderColor: '#00A423', marginBottom: 5 }),
        }}
      >
        <Image
          source={{
            uri: item?.variants?.[0]?.image?.[0] ?? 'https://i.ibb.co/TRtHRG3/Untitled.png',
          }}
          style={styles.image}
        />
        <Text style={styles.text}>{`00${index + 1}`}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <View
        style={{
          position: 'absolute',
          right: 0,
          zIndex: 2,
          height: isCollapsed ? (inputFocus ? '90%' : '70%') : '90%',
          bottom: 50,
        }}
      >
        <TouchableOpacity onPress={toogleCollapse} activeOpacity={0.7}>
          <View
            style={{
              backgroundColor: '#03A9F4',
              borderRadius: 50,
              borderWidth: 1,
              borderColor: '#fefefe',
              padding: 5,
            }}
          >
            <Text
              style={{
                color: '#fff',
                alignSelf: 'center',
              }}
            >
              {btnText}
            </Text>
          </View>
          <View
            style={{
              alignSelf: 'center',
            }}
          >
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
        {isCollapsed && highlightedItem && (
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
            }}
          >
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
              }}
            >
              Displaying
            </Text>
            {renderItem({ item: highlightedItem, index: 0, isDiplay: true })}
          </View>
        )}
      </View>
    </>
  );
};
