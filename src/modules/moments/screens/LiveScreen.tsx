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
import AntDesign from 'react-native-vector-icons/AntDesign';
import LiveRequest from '../components/LiveRequestModal';
import { ViewRanking } from '../components/ViewRanking';
import { ShareLive } from '../components/ShareLive';
import GoliveModal from '../components/GoliveModal';
import { CommonActions, useRoute } from '@react-navigation/native';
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
import RequestSentModal from '../components/RequestSentModal';
import InviteCohostModal from '../components/InviteCohostModal';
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
import FollowCreatorPopup from '../components/FollowCreatorPopup';
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import { SOCKET_EVENTS, socketEvent } from '../../../services/socket/events';
import {
  buildChannelPayload,
  buildCommentPayload,
  buildJoinStreamPayload,
  buildLikePayload,
  buildRequestCohostPayload,
  buildAcceptInvitePayload,
  buildRemoveCohostPayload,
} from '../../../services/socket/live';
import {
  appendUniqueActivities,
  mergeActivityPayloadWithIncoming,
  normalizeActivityList,
  uniqueActivities,
} from '../helpers/activityHelpers';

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
  const [viewerCount, setViewerCount] = useState<number | null>(null);
  const [dataForCohost, setDataFOrCohost] = useState<any>([]);
  const [isCameraEnabled, setIsCameraEnabled] = useState(!Boolean(params?.isViewer));
  const [remoteVideoMutedMap, setRemoteVideoMutedMap] = useState<Record<number, boolean>>({});
  const [remoteAudioMutedMap, setRemoteAudioMutedMap] = useState<Record<number, boolean>>({});
  const [isMicEnabled, setisMicEnabled] = useState(!Boolean(params?.isViewer));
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
  const [streamEndedModal, setStreamEndedModal] = useState(false);
  const [inviteCohostModal, setInviteCohostModal] = useState(false);
  const [inviteData, setInviteData] = useState<any>(null);
  const streamEndedRef = useRef(false);
  const isJoinedRef = useRef(isJoined);
  isJoinedRef.current = isJoined;
  const didCleanupRef = useRef(false);
  const socketListenersCleanupRef = useRef<(() => void) | null>(null);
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
  const [showFollowPopup, setShowFollowPopup] = useState<boolean>(false);
  const { data: followersPayload } = useUserFollowersQuery(user?._id, !!user?._id);
  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const agoraTokenMutation = useAgoraTokenMutation();

  useEffect(() => {
    const users =
      followersPayload?.data?.users ?? followersPayload?.data?.data ?? followersPayload?.data ?? [];

    if (!Array.isArray(users) || !users.length) return;
    console.log(channelName, 'channelName');
    const updatedData = users.map((item: any) => ({ ...item, isInvited: false }));
    dispatch(setUserList(updatedData));
  }, [dispatch, followersPayload]);

  const { channelName, streamToken } = useSelector((state: any) => state.goLive);

  useEffect(() => {
    setViewerCount(null);
  }, [channelName]);

  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;
  const lastTapRef = useRef(0);
  const DOUBLE_TAP_DELAY_MS = 280;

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
    setRemoteVideoMutedMap({});
    setRemoteAudioMutedMap({});
    joinInFlightRef.current = false;
    isJoinedRef.current = false;
    setIsJoined(false);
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
        showMessage('You are now live!');
        joinInFlightRef.current = false;
        isJoinedRef.current = true;
        setIsJoined(true);

        // Enable video module for both roles (audience still needs to receive video)
        try {
          agoraEngine.enableVideo();

          if (isViewer) {
            // Audience should not publish local tracks
            agoraEngineRef.current?.muteLocalAudioStream(true);
            agoraEngineRef.current?.muteLocalVideoStream(true);
          } else {
            // Host: aggressively ensure local camera/mic are publishing.
            agoraEngineRef.current?.setClientRole(ClientRoleType.ClientRoleBroadcaster);
            agoraEngineRef.current?.updateChannelMediaOptions({
              clientRoleType: ClientRoleType.ClientRoleBroadcaster,
              publishCameraTrack: true,
              publishMicrophoneTrack: true,
              autoSubscribeAudio: true,
              autoSubscribeVideo: true,
            });
            agoraEngineRef.current?.enableLocalVideo(true);
            agoraEngineRef.current?.muteLocalVideoStream(false);
            agoraEngineRef.current?.muteLocalAudioStream(false);
            agoraEngineRef.current?.startPreview();
            setIsCameraEnabled(true);
            setisMicEnabled(true);

            // Configure video encoder for broadcasters only
            try {
              agoraEngine.setVideoEncoderConfiguration({
                dimensions: { width: 640, height: 360 },
                frameRate: 15,
                bitrate: 800,
                orientationMode: 0, // ORIENTATION_MODE_ADAPTIVE
              });
            } catch (encoderError) {
              console.log('Video encoder configuration failed:', encoderError);
            }
          }
        } catch (joinSetupError) {
          console.log('Post-join media setup failed:', joinSetupError);
        }
      });
      agoraEngine.addListener('onUserOffline', (connection, Uid) => {
        // Find the userAccount for this uid before removing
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

        // Remove the offline user from cohost thumbnails immediately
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

      // Start preview if not viewer
      if (!isViewer) {
        console.log('Starting preview as broadcaster');
        setIsCameraEnabled(true);
        setisMicEnabled(true);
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

  const leave = async (opts?: { navigateBack?: boolean; resetToFeed?: boolean }) => {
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
      isJoinedRef.current = false;
      joinInFlightRef.current = false;
      showMessage('You have left the live');

      // Clean up all socket listeners for this screen
      cleanupSocketListeners();

      if (opts?.resetToFeed) {
        resetToFeedHome();
        return;
      }

      // Navigate back (fallback if server doesn't respond)
      if (opts?.navigateBack !== false) {
        if (navigation?.canGoBack?.()) navigation.goBack();
      }
    } catch (e) {
      console.log('Error leaving stream:', e);
      // Fallback - try to release engine and leave the screen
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

    // Remove from cohost list
    setDataFOrCohost((prev: any) => {
      if (!prev) return prev;
      return {
        ...prev,
        cohost: (prev.cohost || []).filter(
          (ch: any) => ch?.user?._id !== removedId && ch?._id !== removedId
        ),
      };
    });

    // Remove from remote UIDs
    setRemoteUids((prev: any[]) => prev.filter((r: any) => r?.userAccount !== removedId));

    // Clear selected if it was this user
    setSelectedRemoteUser((prev: any) => (prev?.userAccount === removedId ? null : prev));
  };

  const callRequestForCohost = async () => {
    try {
      console.log('callingcohost');
      socketService.emit(
        SOCKET_EVENTS.REQUEST_FOR_COHOST,
        buildRequestCohostPayload(channelName, user?._id)
      );
    } catch (error) {
      console.log('🚀 ~ callRequestForCohost ~ error:', error);
    }
  };

  const handleMyNewComments = (newComment: string) => {
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [newComment]));
  };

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

  const handleNewCowriesStream = (cowries: any) => {
    console.log('🚀 ~ handleCowriesStream ~ cowries listen:', cowries);
    setCowriesCount(cowries?.cowriesCount);
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [cowries]));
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
    socketService.emit(SOCKET_EVENTS.COWRIES_STREAM, socketData);
  };

  const handleInviteCohost = (data: any) => {
    console.log('🚀 ~ handleInviteCohost ~ data:', data);
    if (data && isViewer) {
      setInviteData(data);
      setInviteCohostModal(true);
    }
  };

  const handleAcceptInvite = () => {
    setInviteCohostModal(false);
    socketService.emit(
      SOCKET_EVENTS.ACCEPT_INVITE,
      buildAcceptInvitePayload(channelName, user?._id)
    );
  };

  const handleDeclineInvite = () => {
    setInviteCohostModal(false);
    setInviteData(null);
  };
  const handleRequest = (data: any) => {
    console.log('🚀 ~ handleRequest ~ data:', data);
    // Only show the "Request Sent" modal to the viewer who requested
    if (data && isViewer) {
      setRequestSentModal(true);
      setJoinLiveModal(false);
    }
  };

  const handleJoinStream = async (data: any) => {
    try {
      console.log('🚀 ~ handleJoinStream ~ data:', data, data?.user, isViewer, 'isViewer');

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
        acc.push({
          ...ch,
          user: userMap[uid] || { _id: uid },
        });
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
      setHostId(data?.createdBy);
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

    // If the viewer receives a leave-stream event (host left), show the ended modal
    if (isViewer && !streamEndedRef.current) {
      streamEndedRef.current = true;
      setStreamEndedModal(true);
      return;
    }

    // Treat leave-stream as a signal that the stream is no longer available
    void leave({ navigateBack: true, resetToFeed: !isViewer });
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

    // For viewers: show a "session ended" modal instead of silently navigating away
    if (isViewer) {
      streamEndedRef.current = true;
      setStreamEndedModal(true);
      return;
    }

    if (message === 'Stream ended') {
      void leave({ navigateBack: true, resetToFeed: !isViewer });
    } else if (message === 'Stream left successfully' && data?.users?.includes(user?._id)) {
      try {
        void leave({ navigateBack: true, resetToFeed: !isViewer });
      } catch (error) {
        console.error('Error leaving the channel:', error);
      }
    } else {
      void leave({ navigateBack: true, resetToFeed: !isViewer });
    }
  };
  // const leaveStream = async () => {
  //   agoraEngineRef.current?.leaveChannel();
  //   console.log('🚀 ~ endStream ~ response:', response);
  //   if (response?.statusCode === 200) {
  //     navigation.goBack();
  //   }
  // };

  const handleAcceptRequest = async (data: any) => {
    console.log('🚀 ~ handleAcceptRequest ~ data:', data);
    if (!data) return;

    // Close the "Request Sent" modal if open
    setRequestSentModal(false);

    // Only transition if this user was a viewer (becoming a cohost)
    if (!isViewer) {
      socketService.emit(SOCKET_EVENTS.JOIN_STREAM, buildJoinStreamPayload(channelName, user?._id));
      return;
    }

    try {
      // Get a publisher token for the cohost role
      const response = await agoraTokenMutation.mutateAsync({
        channelName,
        role: 'publisher',
        userId: user?._id,
      });

      const publisherToken = response?.data?.token;
      if (!publisherToken) {
        console.log('Failed to get publisher token for cohost');
        return;
      }

      // Switch from viewer to cohost
      setIsViewer(false);

      // Renew token first so the engine has publisher credentials
      agoraEngineRef.current?.renewToken(publisherToken);
      latestAgoraTokenRef.current = publisherToken;
      dispatch(setStreamToken(publisherToken));

      // Switch role to broadcaster
      agoraEngineRef.current?.setClientRole(ClientRoleType.ClientRoleBroadcaster);

      // Update channel media options to publish camera & mic tracks
      agoraEngineRef.current?.updateChannelMediaOptions({
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        publishCameraTrack: true,
        publishMicrophoneTrack: true,
        autoSubscribeAudio: true,
        autoSubscribeVideo: true,
      });

      // Enable camera and mic for the new cohost
      agoraEngineRef.current?.enableVideo();
      agoraEngineRef.current?.enableLocalVideo(true);
      agoraEngineRef.current?.muteLocalVideoStream(false);
      agoraEngineRef.current?.muteLocalAudioStream(false);
      agoraEngineRef.current?.startPreview();
      setIsCameraEnabled(true);
      setisMicEnabled(true);

      // Notify the server that this user has joined as cohost
      socketService.emit(SOCKET_EVENTS.JOIN_STREAM, buildJoinStreamPayload(channelName, user?._id));
    } catch (error) {
      console.log('Error transitioning to cohost:', error);
    }
  };

  useEffect(() => {
    // Initial socket connection for the stream
    const initializeSocketConnection = () => {
      console.log('Initializing socket connection for channel:', channelName);

      // socketService.initializeSocket(user?.accessToken)
      // If user is creator of the stream, emit create-stream event

      socketService.emit(SOCKET_EVENTS.JOIN_STREAM, buildJoinStreamPayload(channelName, user?._id));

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
      { event: socketEvent.inviteForCohost(), handler: handleInviteCohost },
      { event: socketEvent.requestForCohost(), handler: handleRequest },
      { event: SOCKET_EVENTS.ACCEPT_REQUEST, handler: handleAcceptRequest },
      { event: SOCKET_EVENTS.ACCEPT_INVITE, handler: handleAcceptRequest },
      { event: SOCKET_EVENTS.REMOVE_COHOST, handler: handleRemoveCohost },
      { event: socketEvent.emojiStreamForChannel(channelName), handler: handleEmoji },
      // { event: socketEvent.streamTokenForUser(user?._id), handler: handleUserToken },
    ]);
  };

  // Cleanup all socket listeners
  const cleanupSocketListeners = () => {
    socketListenersCleanupRef.current?.();
    socketListenersCleanupRef.current = null;
  };

  useEffect(() => {
    if (!channelName) return;
    socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));
    socketService.emit(SOCKET_EVENTS.GET_VIEWERS_COUNT, {
      channel: channelName,
      channelName,
    });
  }, [isViewer, channelName]);

  const switchToHost = () => {
    //joined as cohost
    agoraEngineRef.current?.setClientRole(ClientRoleType.ClientRoleBroadcaster);
  };

  const handleComments = () => {
    const socketData = buildCommentPayload(user?._id, channelName, handleInput);
    socketService.emit(SOCKET_EVENTS.SEND_COMMENT, socketData);
    socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));
    setHandleInput('');
  };

  const handleNewLikes = (newLikes: any) => {
    console.log('[like-stream][listen][LiveScreen]', {
      channelName,
      likeCount: newLikes?.likeCount,
      payload: newLikes,
    });
    setLikeCount(newLikes?.likeCount);
    setMyAllActivityData((prev: any) => appendUniqueActivities(prev, [newLikes]));
  };

  const handleLike = () => {
    const likeData = buildLikePayload(user?._id, channelName);
    // console.log('🚀 ~ handleLike ~ likeData:', likeData);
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
      setShowFollowPopup(false);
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
            <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
              {activityData?.activities?.map((item: any) => {
                return (
                  item?.type === 'create' && (
                    <>
                      <View>
                        <Image
                          source={{ uri: item?.user?.photo }}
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
                    // users: { _id, photo }, cohost: { user: { _id, photo } }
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
                    data={
                      // Exclude the person currently shown in the main view to avoid
                      // duplicate RtcSurfaceView uids (Agora only renders one per uid)
                      [dataForCohost.host]
                        .concat(dataForCohost.cohost?.map((cohost: any) => cohost.user) || [])
                        .filter((item: any) => {
                          // The main view shows selectedRemoteUser or current user's own camera
                          const mainViewUserId = selectedRemoteUser
                            ? selectedRemoteUser.userAccount
                            : user?._id;
                          return item?._id !== mainViewUserId;
                        })
                    }
                    keyExtractor={item => item?._id}
                    extraData={selectedRemoteUser}
                    renderItem={({ item }) => {
                      const remoteEntry = remoteUids?.find(
                        (r: any) => r?.userAccount === item?._id
                      );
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
                          : typeof joinedUid === 'number' &&
                            Boolean(remoteVideoMutedMap[joinedUid]);
                      const isTileMuted =
                        item?._id === user?._id
                          ? !isMicEnabled
                          : typeof joinedUid === 'number' &&
                            Boolean(remoteAudioMutedMap[joinedUid]);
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
                                console.log('remove', item, removeGuestId);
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
                          {/* <View className="flex-row items-center absolute bottom-1" style={{ zIndex: 10 }}>
                            <CowriesSmall />
                            <Text className="text-white text-[10.39px] font-medium">
                              {cowriesCount}
                            </Text>
                          </View> */}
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
                  maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
                  keyExtractor={(item: any, index) =>
                    `${item?.id ?? item?._id ?? item?.createdAt ?? item?.timestamp ?? 'activity'}-${index}`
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
          onPressButton1={() => leave({ resetToFeed: true })}
          buttonColor1="#FF3B30"
        />
        <GoliveModal
          visible={joinLiveModal}
          onClose={() => setJoinLiveModal(false)}
          modalHeading="Join Live"
          modalText="Your followers will be notified that you are going live"
          singleButtonText="Send Request"
          onPressSingleButton={callRequestForCohost}
        />
        <GoliveModal
          visible={streamEndedModal}
          onClose={() => {
            setStreamEndedModal(false);
            void leave({ navigateBack: true });
          }}
          modalHeading="Session Ended"
          modalText="The host has ended this live session."
          singleButtonText="OK"
          onPressSingleButton={() => {
            setStreamEndedModal(false);
            void leave({ navigateBack: true });
          }}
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
        <InviteCohostModal
          visible={inviteCohostModal}
          onClose={handleDeclineInvite}
          inviterName={inviteData?.inviter?.userName || ''}
          inviterPhoto={inviteData?.inviter?.photo || ''}
          userPhoto={user?.photo || ''}
          onAccept={handleAcceptInvite}
          onDecline={handleDeclineInvite}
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

        {/* Follow Creator Popup - shown to viewers who don't follow the host */}
        <FollowCreatorPopup
          visible={showFollowPopup && isViewer && !followed}
          hostName={dataForCohost?.host?.userName}
          hostPhoto={dataForCohost?.host?.photo}
          onFollow={followUnfollowUser}
          onClose={() => setShowFollowPopup(false)}
        />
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
