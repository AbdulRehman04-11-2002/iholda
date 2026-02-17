import { useCallback, useEffect, useMemo, useRef } from 'react';
import { CommonActions } from '@react-navigation/native';
import { PermissionsAndroid, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner-native';

import {
  useAgoraTokenMutation,
  useRejectLiveRequestMutation,
} from '../../../../services/golive/golive.mutation';
import { socketEvent, SOCKET_EVENTS } from '../../../../services/socket/events';
import { userSelector } from '../../../../store/auth/userSelectors';
import { setClearSendRequestList, setStreamToken } from '../../../../store/golive';
import { RootState } from '../../../../store/store';
import { createAgoraGateway } from '../transport/agoraGateway';
import { liveSocketGateway } from '../transport/liveSocketGateway';
import { useLiveActivity } from './useLiveActivity';
import { getLiveCapabilities } from '../domain/capabilities';
import { useLiveSession } from '../state/LiveSessionContext';
import { UnifiedLiveParams } from '../domain/types';

type UseLiveSessionCoreOptions = {
  enabled?: boolean;
  navigation: any;
  routeParams: UnifiedLiveParams;
  onNavigateProductDetails?: (productId: string, hostId: string) => void;
};

const toIdString = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);

  return String(
    value?._id ??
      value?.id ??
      value?.userId ??
      value?.coHostId ??
      value?.cohostId ??
      value?.user?._id ??
      value?.userAccount ??
      ''
  );
};

const normalizeJoinPayload = (payload: any) => {
  const userMap: Record<string, any> = {};
  (payload?.activities || []).forEach((activity: any) => {
    if (activity?.user?._id) {
      userMap[activity.user._id] = activity.user;
    }
  });

  const host = userMap[payload?.createdBy] || { _id: payload?.createdBy };
  const seen = new Set<string>();
  const cohosts = (payload?.coHosts || []).reduce((acc: any[], entry: any) => {
    const id = toIdString(entry?.user);
    if (!id || seen.has(id)) return acc;
    seen.add(id);
    acc.push({ ...entry, user: userMap[id] || { _id: id } });
    return acc;
  }, []);

  const users = (payload?.activities || [])
    .filter((item: any) => item?.type === 'join' && item?.user?._id)
    .map((item: any) => item.user);

  const parsedViewerCount = Number(payload?.viewerCount);
  const viewerCount = Number.isFinite(parsedViewerCount)
    ? Math.max(0, parsedViewerCount)
    : users.length;

  return {
    host,
    cohosts,
    users,
    viewerCount,
  };
};

const requestLivePermissions = async () => {
  if (Platform.OS !== 'android') {
    return true;
  }

  const granted = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    PermissionsAndroid.PERMISSIONS.CAMERA,
  ]);

  return (
    granted[PermissionsAndroid.PERMISSIONS.CAMERA] === 'granted' &&
    granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === 'granted'
  );
};

export const useLiveSessionCore = ({
  enabled = true,
  navigation,
  routeParams,
  onNavigateProductDetails,
}: UseLiveSessionCoreOptions) => {
  const { state, dispatch } = useLiveSession();
  const reduxDispatch = useDispatch();
  const { user }: any = useSelector(userSelector);
  const { channelName: storeChannelName, streamToken: storeStreamToken } = useSelector(
    (root: RootState) => root.goLive
  );

  const capabilities = useMemo(() => getLiveCapabilities(state.mode), [state.mode]);
  const { mutateAsync: requestAgoraToken } = useAgoraTokenMutation();
  const { mutateAsync: rejectLiveRequest } = useRejectLiveRequestMutation();
  const agoraGatewayRef = useRef(createAgoraGateway());
  const socketListenersCleanupRef = useRef<(() => void) | null>(null);
  const joinInFlightRef = useRef(false);
  const tokenRefreshInFlightRef = useRef(false);
  const cohostPromotionInFlightRef = useRef(false);
  const didCleanupRef = useRef(false);
  const stateRef = useRef(state);

  const { applyActivityPayload, applyLikePayload, applyViewerCountPayload } = useLiveActivity();

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const channelName = state.channelName ?? storeChannelName;
  const streamToken = state.streamToken ?? storeStreamToken;

  const setModal = useCallback(
    (key: keyof typeof state.modals, value: boolean) => {
      dispatch({ type: 'SET_MODAL', payload: { key, value } });
    },
    [dispatch]
  );

  const setStreamTokenValue = useCallback(
    (token: string | null) => {
      dispatch({ type: 'PATCH', payload: { streamToken: token } });
      if (token) {
        reduxDispatch(setStreamToken(token));
      }
    },
    [dispatch, reduxDispatch]
  );

  const requestToken = useCallback(
    async (role: 'publisher' | 'subscriber') => {
      if (!channelName) return null;
      try {
        const response = await requestAgoraToken({
          channelName,
          role,
          userId: user?._id,
        });

        const token = response?.data?.token;
        if (typeof token === 'string' && token.length) {
          setStreamTokenValue(token);
          return token;
        }
      } catch (error) {
        console.log('Failed to request agora token:', error);
      }

      return null;
    },
    [channelName, requestAgoraToken, setStreamTokenValue, user?._id]
  );

  const renewAgoraToken = useCallback(async () => {
    if (!channelName || tokenRefreshInFlightRef.current) return;
    tokenRefreshInFlightRef.current = true;

    try {
      const role = stateRef.current.isViewer ? 'subscriber' : 'publisher';
      const token = await requestToken(role);
      if (token) {
        agoraGatewayRef.current.renewToken(token);
      }
    } finally {
      tokenRefreshInFlightRef.current = false;
    }
  }, [channelName, requestToken]);

  const cleanupSockets = useCallback(() => {
    socketListenersCleanupRef.current?.();
    socketListenersCleanupRef.current = null;
  }, []);

  const destroyAgora = useCallback(() => {
    agoraGatewayRef.current.destroy();
    joinInFlightRef.current = false;
    dispatch({
      type: 'PATCH',
      payload: {
        isJoined: false,
        remoteUids: [],
        selectedRemoteUser: null,
        remoteVideoMutedMap: {},
        remoteAudioMutedMap: {},
      },
    });
  }, [dispatch]);

  const resetToFeedHome = useCallback(() => {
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
  }, [navigation]);

  const leave = useCallback(
    (opts?: { navigateBack?: boolean; resetToFeed?: boolean; emitLeave?: boolean }) => {
      if (!channelName || !user?._id) {
        if (opts?.navigateBack !== false && navigation?.canGoBack?.()) {
          navigation.goBack();
        }
        return;
      }

      if (didCleanupRef.current) {
        if (opts?.resetToFeed) {
          resetToFeedHome();
          return;
        }

        if (opts?.navigateBack !== false && navigation?.canGoBack?.()) {
          navigation.goBack();
        }
        return;
      }

      didCleanupRef.current = true;
      dispatch({ type: 'PATCH', payload: { status: 'leaving' } });

      if (opts?.emitLeave !== false) {
        liveSocketGateway.emitLeaveStream(channelName, user?._id);
      }

      cleanupSockets();
      destroyAgora();
      reduxDispatch(setClearSendRequestList([] as any));

      dispatch({
        type: 'PATCH',
        payload: {
          modals: {
            ...stateRef.current.modals,
            endLive: false,
            joinLive: false,
            inviteCohost: false,
            requestSent: false,
          },
          status: 'idle',
          inputText: '',
          inputFocused: false,
          pendingCohostRequests: [],
          streamViewers: [],
          emojiEvents: [],
          orderEvent: null,
        },
      });

      if (opts?.resetToFeed) {
        resetToFeedHome();
        return;
      }

      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) {
        navigation.goBack();
      }
    },
    [
      channelName,
      cleanupSockets,
      destroyAgora,
      dispatch,
      navigation,
      reduxDispatch,
      resetToFeedHome,
      user?._id,
    ]
  );

  const endLive = useCallback(() => {
    if (!channelName || !user?._id) return;
    liveSocketGateway.emitEndStream(channelName, user?._id);
    leave({ resetToFeed: true, emitLeave: false });
  }, [channelName, leave, user?._id]);

  const bindAgoraListeners = useCallback(() => {
    const gateway = agoraGatewayRef.current;
    gateway.removeAllListeners();

    gateway.addListener('onJoinChannelSuccess', () => {
      joinInFlightRef.current = false;
      dispatch({
        type: 'PATCH',
        payload: {
          isJoined: true,
          status: 'joined',
        },
      });
      toast.info('You are now live!');
    });

    gateway.addListener('onUserJoined', (_connection: any, uid: number) => {
      const info = gateway.getEngine()?.getUserInfoByUid(uid);
      const remoteAccount = toIdString(info?.userAccount);

      if (remoteAccount && remoteAccount === toIdString(user?._id)) {
        return;
      }

      dispatch({
        type: 'UPSERT_REMOTE_UID',
        payload: {
          uid,
          userAccount: remoteAccount || undefined,
        },
      });
    });

    gateway.addListener('onUserInfoUpdated', (uid: number, info: any) => {
      const remoteAccount = toIdString(info?.userAccount);
      if (!remoteAccount || remoteAccount === toIdString(user?._id)) {
        return;
      }

      dispatch({
        type: 'UPSERT_REMOTE_UID',
        payload: {
          uid,
          userAccount: remoteAccount,
        },
      });
    });

    gateway.addListener('onUserOffline', (_connection: any, uid: number) => {
      const info = gateway.getEngine()?.getUserInfoByUid(uid);
      const account = info?.userAccount;

      dispatch({ type: 'REMOVE_REMOTE_UID', payload: uid });

      if (account) {
        dispatch({
          type: 'PATCH',
          payload: {
            cohosts: stateRef.current.cohosts.filter(
              (item: any) => toIdString(item?.user?._id) !== toIdString(account)
            ),
          },
        });
      }
    });

    gateway.addListener('onUserMuteVideo', (_connection: any, uid: number, muted: boolean) => {
      dispatch({ type: 'SET_REMOTE_VIDEO_MUTED', payload: { uid, muted: Boolean(muted) } });
    });

    gateway.addListener('onUserMuteAudio', (_connection: any, uid: number, muted: boolean) => {
      dispatch({ type: 'SET_REMOTE_AUDIO_MUTED', payload: { uid, muted: Boolean(muted) } });
    });

    gateway.addListener('onRequestToken', () => {
      void renewAgoraToken();
    });

    gateway.addListener('onTokenPrivilegeWillExpire', () => {
      void renewAgoraToken();
    });

    gateway.addListener('onError', (code: number, message: string) => {
      joinInFlightRef.current = false;
      dispatch({
        type: 'PATCH',
        payload: {
          status: 'error',
          errorMessage: message || `Agora error: ${String(code)}`,
        },
      });
    });
  }, [dispatch, renewAgoraToken, user?._id]);

  const ensureJoinedAgora = useCallback(async () => {
    if (!channelName || !user?._id || stateRef.current.isJoined || joinInFlightRef.current) {
      return;
    }

    if (!stateRef.current.isViewer) {
      const hasPermission = await requestLivePermissions();
      if (!hasPermission) {
        toast.error('Camera/Microphone permission required');
        return;
      }
    }

    let tokenToUse: string | null = null;

    if (!stateRef.current.isViewer) {
      tokenToUse = await requestToken('publisher');
    } else {
      tokenToUse =
        routeParams?.tokenOfAgora ??
        stateRef.current.streamToken ??
        (await requestToken('subscriber'));
    }

    if (!tokenToUse) {
      dispatch({
        type: 'PATCH',
        payload: {
          status: 'error',
          errorMessage: 'Missing Agora token.',
        },
      });
      toast.error('Unable to join live', { description: 'Missing Agora token.' });
      return;
    }

    joinInFlightRef.current = true;
    bindAgoraListeners();

    const result = agoraGatewayRef.current.join({
      channelName,
      token: tokenToUse,
      userAccount: user?._id,
      isViewer: stateRef.current.isViewer,
    });

    dispatch({
      type: 'PATCH',
      payload: {
        isMicEnabled: !stateRef.current.isViewer,
        isCameraEnabled: !stateRef.current.isViewer,
        status: 'joining',
      },
    });

    if (typeof result === 'number' && result !== 0) {
      joinInFlightRef.current = false;
      dispatch({
        type: 'PATCH',
        payload: {
          status: 'error',
          errorMessage: `Failed to join channel. Error code: ${result}`,
        },
      });
    }
  }, [
    bindAgoraListeners,
    channelName,
    dispatch,
    requestToken,
    routeParams?.tokenOfAgora,
    user?._id,
  ]);

  const isPayloadForCurrentChannel = useCallback(
    (payload: any) => {
      const payloadChannel = payload?.channelName ?? payload?.channel;
      return !payloadChannel || !channelName || payloadChannel === channelName;
    },
    [channelName]
  );

  const handleJoinStream = useCallback(
    async (payload: any) => {
      if (!isPayloadForCurrentChannel(payload)) return;

      const normalized = normalizeJoinPayload(payload);
      dispatch({
        type: 'SET_PARTICIPANTS',
        payload: {
          host: normalized.host,
          cohosts: normalized.cohosts,
          users: normalized.users,
        },
      });
      dispatch({
        type: 'PATCH',
        payload: {
          viewerCount: normalized.viewerCount,
          followed: payload?.isFollows ?? stateRef.current.followed,
          showFollowPopup: stateRef.current.isViewer && payload?.isFollows === false,
        },
      });

      const selfId = toIdString(user?._id);
      const isSelfNowCohost =
        capabilities.cohost &&
        stateRef.current.isViewer &&
        !cohostPromotionInFlightRef.current &&
        Boolean(selfId) &&
        normalized.cohosts.some((entry: any) => {
          const candidateId = toIdString(
            entry?.user?._id ??
              entry?.user ??
              entry?._id ??
              entry?.coHostId ??
              entry?.cohostId
          );
          return candidateId === selfId;
        });

      if (isSelfNowCohost) {
        cohostPromotionInFlightRef.current = true;
        try {
          const hasPermission = await requestLivePermissions();
          if (!hasPermission) {
            toast.error('Camera/Microphone permission required');
            return;
          }

          const publisherToken = await requestToken('publisher');
          if (!publisherToken) return;

          agoraGatewayRef.current.renewToken(publisherToken);
          agoraGatewayRef.current.setBroadcasterRole();

          const nextRoleState = {
            isViewer: false,
            isCameraEnabled: true,
            isMicEnabled: true,
          };
          dispatch({
            type: 'PATCH',
            payload: nextRoleState,
          });
          stateRef.current = {
            ...stateRef.current,
            ...nextRoleState,
          };

          liveSocketGateway.emitJoinStream(channelName, user?._id);
          setModal('requestSent', false);
          setModal('inviteCohost', false);
        } finally {
          cohostPromotionInFlightRef.current = false;
        }
        return;
      }

      liveSocketGateway.emitGetActivities(channelName);
      if (capabilities.catalog) {
        liveSocketGateway.emitDisplayMenu(channelName);
      }

      await ensureJoinedAgora();
    },
    [
      capabilities.catalog,
      capabilities.cohost,
      channelName,
      dispatch,
      ensureJoinedAgora,
      isPayloadForCurrentChannel,
      requestToken,
      setModal,
      user?._id,
    ]
  );

  const handleLeaveStream = useCallback(
    (payload: any) => {
      if (!isPayloadForCurrentChannel(payload)) return;

      const normalized = normalizeJoinPayload(payload);
      dispatch({
        type: 'SET_PARTICIPANTS',
        payload: {
          host: normalized.host,
          cohosts: normalized.cohosts,
          users: normalized.users,
        },
      });
      dispatch({ type: 'PATCH', payload: { viewerCount: normalized.viewerCount } });

      if (stateRef.current.isViewer && !stateRef.current.streamEnded) {
        dispatch({
          type: 'PATCH',
          payload: {
            streamEnded: true,
          },
        });
        setModal('streamEnded', true);
        return;
      }

      leave({ navigateBack: true, resetToFeed: !stateRef.current.isViewer, emitLeave: false });
    },
    [dispatch, isPayloadForCurrentChannel, leave, setModal]
  );

  const handleEndStream = useCallback(
    (_payload: any) => {
      if (stateRef.current.isViewer) {
        dispatch({ type: 'PATCH', payload: { streamEnded: true } });
        setModal('streamEnded', true);
        return;
      }

      leave({ navigateBack: true, resetToFeed: true, emitLeave: false });
    },
    [dispatch, leave, setModal]
  );

  const handleInviteCohost = useCallback(
    (payload: any) => {
      if (!capabilities.cohost || !stateRef.current.isViewer) return;
      dispatch({
        type: 'PATCH',
        payload: {
          inviteData: payload,
        },
      });
      setModal('inviteCohost', true);
    },
    [capabilities.cohost, dispatch, setModal]
  );

  const handleCohostRequestFeedback = useCallback(
    (_payload: any) => {
      if (!capabilities.cohost || !stateRef.current.isViewer) return;
      setModal('joinLive', false);
      setModal('requestSent', true);
    },
    [capabilities.cohost, setModal]
  );

  const handleAcceptToCohost = useCallback(
    async (_payload: any) => {
      if (
        !capabilities.cohost ||
        !stateRef.current.isViewer ||
        !channelName ||
        !user?._id ||
        cohostPromotionInFlightRef.current
      ) {
        return;
      }

      cohostPromotionInFlightRef.current = true;

      try {
        const hasPermission = await requestLivePermissions();
        if (!hasPermission) {
          toast.error('Camera/Microphone permission required');
          return;
        }

        const publisherToken = await requestToken('publisher');
        if (!publisherToken) return;

        agoraGatewayRef.current.renewToken(publisherToken);
        agoraGatewayRef.current.setBroadcasterRole();

        const nextRoleState = {
          isViewer: false,
          isCameraEnabled: true,
          isMicEnabled: true,
        };
        dispatch({
          type: 'PATCH',
          payload: nextRoleState,
        });
        stateRef.current = {
          ...stateRef.current,
          ...nextRoleState,
        };

        liveSocketGateway.emitJoinStream(channelName, user?._id);
        setModal('requestSent', false);
        setModal('inviteCohost', false);
      } finally {
        cohostPromotionInFlightRef.current = false;
      }
    },
    [
      capabilities.cohost,
      channelName,
      dispatch,
      requestToken,
      setModal,
      user?._id,
    ]
  );

  const handleRemoveCohost = useCallback(
    (payload: any) => {
      if (!capabilities.cohost) return;
      const removedId = toIdString(
        payload?.coHostId ??
          payload?.cohostId ??
          payload?.removedUserId ??
          payload?.removedUser ??
          payload?.coHost ??
          payload?.cohost ??
          payload?.userId ??
          payload?.user
      );

      if (!removedId) return;

      dispatch({
        type: 'PATCH',
        payload: {
          cohosts: stateRef.current.cohosts.filter((item: any) => {
            const userId = toIdString(item?.user?._id ?? item?.user);
            const cohostId = toIdString(item?._id);
            return userId !== removedId && cohostId !== removedId;
          }),
        },
      });

      if (removedId === toIdString(user?._id)) {
        cohostPromotionInFlightRef.current = false;
        agoraGatewayRef.current.setViewerRole();
        dispatch({
          type: 'PATCH',
          payload: {
            isViewer: true,
            isCameraEnabled: false,
            isMicEnabled: false,
          },
        });
      }
    },
    [capabilities.cohost, dispatch, user?._id]
  );

  const handleDisplayMenu = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      if (!isPayloadForCurrentChannel(payload)) return;
      dispatch({ type: 'SET_MENUS', payload: payload?.menuItems?.products || [] });
    },
    [capabilities.catalog, dispatch, isPayloadForCurrentChannel]
  );

  const handleMenuUpdate = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      if (!isPayloadForCurrentChannel(payload)) return;
      dispatch({ type: 'SET_MENUS', payload: payload?.menu?.products || [] });
    },
    [capabilities.catalog, dispatch, isPayloadForCurrentChannel]
  );

  const handleHighlightMenu = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      if (!isPayloadForCurrentChannel(payload)) return;
      const highlighted =
        payload?.menu?._id ?? payload?.menu ?? payload?.menuId ?? payload?.highlightMenuId ?? null;
      dispatch({ type: 'SET_HIGHLIGHT_MENU', payload: highlighted });
    },
    [capabilities.catalog, dispatch, isPayloadForCurrentChannel]
  );

  const handlePendingRequests = useCallback(
    (payload: any) => {
      if (!capabilities.cohost) return;
      const requests = payload?.pendingRequests ?? [];
      dispatch({ type: 'SET_PENDING_REQUESTS', payload: requests });
    },
    [capabilities.cohost, dispatch]
  );

  const handleStreamViewers = useCallback(
    (payload: any) => {
      if (!capabilities.cohost) return;
      dispatch({ type: 'SET_STREAM_VIEWERS', payload: payload?.viewers ?? [] });
    },
    [capabilities.cohost, dispatch]
  );

  const handleEmojiStream = useCallback(
    (payload: any) => {
      if (!isPayloadForCurrentChannel(payload)) return;
      const emoji = payload?.emoji;
      if (!emoji) return;
      dispatch({
        type: 'PUSH_EMOJI_EVENT',
        payload: {
          emoji,
          userId: payload?.userId ? String(payload.userId) : undefined,
          at: Date.now(),
        },
      });
    },
    [dispatch, isPayloadForCurrentChannel]
  );

  const handleOrderStatusUpdate = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      dispatch({ type: 'SET_ORDER_EVENT', payload: { type: 'updated', payload } });
    },
    [capabilities.catalog, dispatch]
  );

  const handleOrderCancelled = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      dispatch({ type: 'SET_ORDER_EVENT', payload: { type: 'cancelled', payload } });
    },
    [capabilities.catalog, dispatch]
  );

  const handleOrderPlaced = useCallback(
    (payload: any) => {
      if (!capabilities.catalog) return;
      dispatch({ type: 'SET_ORDER_EVENT', payload: { type: 'placed', payload } });
    },
    [capabilities.catalog, dispatch]
  );

  useEffect(() => {
    dispatch({
      type: 'PATCH',
      payload: {
        channelName: channelName ?? null,
        streamToken: streamToken ?? null,
      },
    });
  }, [channelName, dispatch, streamToken]);

  useEffect(() => {
    if (!enabled || !channelName || !user?._id) return;

    didCleanupRef.current = false;

    liveSocketGateway.emitJoinStream(channelName, user?._id);
    liveSocketGateway.emitGetActivities(channelName);
    liveSocketGateway.emitGetViewersCount(channelName);

    if (capabilities.cohost) {
      liveSocketGateway.emitGetPendingRequests(channelName, user?._id);
      liveSocketGateway.emitGetStreamViewers(channelName, user?._id);
    }

    const listeners: Array<{ event: string; handler: (payload: any) => void }> = [
      { event: SOCKET_EVENTS.JOIN_STREAM, handler: (payload: any) => void handleJoinStream(payload) },
      { event: SOCKET_EVENTS.LEAVE_STREAM, handler: handleLeaveStream },
      { event: SOCKET_EVENTS.END_STREAM, handler: handleEndStream },
      { event: SOCKET_EVENTS.GET_ACTIVITIES, handler: applyActivityPayload },
      { event: SOCKET_EVENTS.SEND_COMMENT, handler: applyActivityPayload },
      { event: SOCKET_EVENTS.LIKE_STREAM, handler: applyLikePayload },
      { event: socketEvent.likeStreamForChannel(channelName), handler: applyLikePayload },
      { event: SOCKET_EVENTS.GET_VIEWERS_COUNT, handler: applyViewerCountPayload },
      { event: SOCKET_EVENTS.EMOJI_STREAM, handler: handleEmojiStream },
      { event: socketEvent.emojiStreamForChannel(channelName), handler: handleEmojiStream },
    ];

    if (capabilities.cohost) {
      listeners.push({ event: socketEvent.inviteForCohost(), handler: handleInviteCohost });
      listeners.push({ event: socketEvent.requestForCohost(user?._id), handler: handleCohostRequestFeedback });
      listeners.push({ event: SOCKET_EVENTS.GET_PENDING_REQUESTS, handler: handlePendingRequests });
      listeners.push({ event: SOCKET_EVENTS.GET_STREAM_VIEWERS, handler: handleStreamViewers });
      listeners.push({ event: SOCKET_EVENTS.ACCEPT_REQUEST, handler: (payload: any) => void handleAcceptToCohost(payload) });
      listeners.push({ event: SOCKET_EVENTS.ACCEPT_INVITE, handler: (payload: any) => void handleAcceptToCohost(payload) });
      listeners.push({ event: socketEvent.acceptRequestForUser(user?._id), handler: (payload: any) => void handleAcceptToCohost(payload) });
      listeners.push({ event: socketEvent.acceptInviteForUser(user?._id), handler: (payload: any) => void handleAcceptToCohost(payload) });
      listeners.push({ event: SOCKET_EVENTS.REMOVE_COHOST, handler: handleRemoveCohost });
    }

    if (capabilities.catalog) {
      listeners.push({ event: SOCKET_EVENTS.DISPLAY_MENU, handler: handleDisplayMenu });
      listeners.push({ event: SOCKET_EVENTS.REMOVE_MENU, handler: handleMenuUpdate });
      listeners.push({ event: SOCKET_EVENTS.ADD_MENU, handler: handleMenuUpdate });
      listeners.push({ event: SOCKET_EVENTS.HIGHLIGHT_MENU, handler: handleHighlightMenu });
      listeners.push({ event: socketEvent.removeMenuForChannel(channelName), handler: handleMenuUpdate });
      listeners.push({ event: socketEvent.addMenuForChannel(channelName), handler: handleMenuUpdate });
      listeners.push({ event: socketEvent.highlightMenuForChannel(channelName), handler: handleHighlightMenu });
      listeners.push({ event: socketEvent.updateOrderStatusForUser(user?._id), handler: handleOrderStatusUpdate });
      listeners.push({ event: socketEvent.cancelOrderForUser(user?._id), handler: handleOrderCancelled });
      listeners.push({ event: socketEvent.placeOrderForChannel(channelName), handler: handleOrderPlaced });
    }

    socketListenersCleanupRef.current = liveSocketGateway.subscribeMany(listeners);

    return () => {
      cleanupSockets();
      destroyAgora();
    };
  }, [
    applyActivityPayload,
    applyLikePayload,
    applyViewerCountPayload,
    capabilities.catalog,
    capabilities.cohost,
    channelName,
    cleanupSockets,
    destroyAgora,
    enabled,
    handleAcceptToCohost,
    handleCohostRequestFeedback,
    handleDisplayMenu,
    handleEndStream,
    handleEmojiStream,
    handleHighlightMenu,
    handleOrderCancelled,
    handleOrderPlaced,
    handleOrderStatusUpdate,
    handlePendingRequests,
    handleInviteCohost,
    handleJoinStream,
    handleLeaveStream,
    handleMenuUpdate,
    handleRemoveCohost,
    handleStreamViewers,
    user?._id,
  ]);

  useEffect(() => {
    if (!state.highlightMenuId || !Array.isArray(state.menus)) {
      dispatch({ type: 'PATCH', payload: { highlightedItem: null } });
      return;
    }

    const highlightedItem = state.menus.find(item => item?._id === state.highlightMenuId) ?? null;
    dispatch({ type: 'PATCH', payload: { highlightedItem } });
  }, [dispatch, state.highlightMenuId, state.menus]);

  const sendComment = useCallback(() => {
    const text = state.inputText?.trim?.() || '';
    if (!text || !channelName || !user?._id) return;

    liveSocketGateway.emitSendComment(user?._id, channelName, text);
    liveSocketGateway.emitGetActivities(channelName);
    dispatch({ type: 'PATCH', payload: { inputText: '', commentReply: null } });
  }, [channelName, dispatch, state.inputText, user?._id]);

  const sendLike = useCallback(() => {
    if (!channelName || !user?._id) return;
    liveSocketGateway.emitLike(user?._id, channelName);
    liveSocketGateway.emitGetActivities(channelName);
  }, [channelName, user?._id]);

  const sendEmoji = useCallback(
    (emoji: string) => {
      if (!emoji || !channelName || !user?._id) return;
      liveSocketGateway.emitEmoji(user?._id, channelName, emoji);
      dispatch({
        type: 'PUSH_EMOJI_EVENT',
        payload: {
          emoji,
          userId: String(user?._id),
          at: Date.now(),
        },
      });
    },
    [channelName, dispatch, user?._id]
  );

  const toggleMic = useCallback(
    (enabled: boolean) => {
      agoraGatewayRef.current.setMicEnabled(enabled);
      dispatch({ type: 'PATCH', payload: { isMicEnabled: enabled } });
    },
    [dispatch]
  );

  const toggleCamera = useCallback(
    (enabled: boolean) => {
      agoraGatewayRef.current.setCameraEnabled(enabled);
      dispatch({ type: 'PATCH', payload: { isCameraEnabled: enabled } });
    },
    [dispatch]
  );

  const requestCohost = useCallback(() => {
    if (!capabilities.cohost || !channelName || !user?._id) return;
    liveSocketGateway.emitRequestCohost(channelName, user?._id);
    setModal('joinLive', false);
    setModal('requestSent', true);
  }, [capabilities.cohost, channelName, setModal, user?._id]);

  const fetchPendingRequests = useCallback(() => {
    if (!capabilities.cohost || !channelName || !user?._id) return;
    liveSocketGateway.emitGetPendingRequests(channelName, user?._id);
  }, [capabilities.cohost, channelName, user?._id]);

  const acceptCohostRequest = useCallback(
    (senderId: string) => {
      if (!capabilities.cohost || !channelName || !user?._id || !senderId) return;
      liveSocketGateway.emitAcceptRequest(channelName, senderId, user?._id);
      dispatch({
        type: 'SET_PENDING_REQUESTS',
        payload: stateRef.current.pendingCohostRequests.filter(
          (request: any) => toIdString(request?._id ?? request?.user?._id) !== toIdString(senderId)
        ),
      });
    },
    [capabilities.cohost, channelName, dispatch, user?._id]
  );

  const rejectCohostRequest = useCallback(
    async (senderId: string) => {
      if (!capabilities.cohost || !channelName || !senderId) return;
      try {
        await rejectLiveRequest({ channelName, sender: senderId });
      } catch (error) {
        console.log('Failed to reject live request:', error);
      } finally {
        dispatch({
          type: 'SET_PENDING_REQUESTS',
          payload: stateRef.current.pendingCohostRequests.filter(
            (request: any) => toIdString(request?._id ?? request?.user?._id) !== toIdString(senderId)
          ),
        });
      }
    },
    [capabilities.cohost, channelName, dispatch, rejectLiveRequest]
  );

  const fetchStreamViewers = useCallback(
    (search?: string) => {
      if (!capabilities.cohost || !channelName || !user?._id) return;
      liveSocketGateway.emitGetStreamViewers(channelName, user?._id, search);
    },
    [capabilities.cohost, channelName, user?._id]
  );

  const inviteViewerAsCohost = useCallback(
    (receiverId: string) => {
      if (!capabilities.cohost || !channelName || !user?._id || !receiverId) return;
      liveSocketGateway.emitInviteCohost(channelName, user?._id, receiverId);
      dispatch({
        type: 'SET_STREAM_VIEWERS',
        payload: stateRef.current.streamViewers.map((viewer: any) => {
          if (toIdString(viewer?._id) !== toIdString(receiverId)) {
            return viewer;
          }
          return { ...viewer, isInvited: true };
        }),
      });
    },
    [capabilities.cohost, channelName, dispatch, user?._id]
  );

  const acceptInvite = useCallback(() => {
    if (!capabilities.cohost || !channelName || !user?._id) return;
    liveSocketGateway.emitAcceptInvite(channelName, user?._id);
  }, [capabilities.cohost, channelName, user?._id]);

  const declineInvite = useCallback(() => {
    dispatch({ type: 'PATCH', payload: { inviteData: null } });
    setModal('inviteCohost', false);
  }, [dispatch, setModal]);

  const removeCohost = useCallback(
    (cohostId?: string | null) => {
      if (!capabilities.cohost || !channelName || !user?._id || !cohostId) return;
      liveSocketGateway.emitRemoveCohost(channelName, user?._id, cohostId);
      setModal('removeGuest', false);
    },
    [capabilities.cohost, channelName, setModal, user?._id]
  );

  const displayMenu = useCallback(() => {
    if (!capabilities.catalog || !channelName) return;
    liveSocketGateway.emitDisplayMenu(channelName);
  }, [capabilities.catalog, channelName]);

  const highlightMenu = useCallback(
    (menuId?: string | null) => {
      if (!capabilities.catalog || !channelName || !menuId) return;
      dispatch({ type: 'SET_HIGHLIGHT_MENU', payload: menuId });
      liveSocketGateway.emitHighlightMenu(channelName, menuId);
    },
    [capabilities.catalog, channelName, dispatch]
  );

  const removeMenu = useCallback(
    (menuId?: string | null) => {
      if (!capabilities.catalog || !channelName || !menuId) return;
      if (stateRef.current.highlightMenuId === menuId) {
        dispatch({ type: 'SET_HIGHLIGHT_MENU', payload: null });
      }
      liveSocketGateway.emitRemoveMenu(channelName, menuId);
    },
    [capabilities.catalog, channelName, dispatch]
  );

  const placeOrder = useCallback(
    (payload: Record<string, any>) => {
      if (!capabilities.catalog || !payload) return;
      liveSocketGateway.emitPlaceOrder(payload);
    },
    [capabilities.catalog]
  );

  const openHighlightedProduct = useCallback(() => {
    if (!onNavigateProductDetails || !state.highlightMenuId) return;
    const hostId = toIdString(state.host?._id ?? state.host?.user?._id ?? state.host?.id ?? state.host?.createdBy);
    if (!hostId) return;
    onNavigateProductDetails(state.highlightMenuId, hostId);
  }, [onNavigateProductDetails, state.highlightMenuId, state.host]);

  const shiftEmojiEvent = useCallback(() => {
    dispatch({ type: 'SHIFT_EMOJI_EVENT' });
  }, [dispatch]);

  return {
    state,
    capabilities,
    actions: {
      setModal,
      leave,
      endLive,
      sendComment,
      sendLike,
      sendEmoji,
      toggleMic,
      toggleCamera,
      requestCohost,
      fetchPendingRequests,
      acceptCohostRequest,
      rejectCohostRequest,
      fetchStreamViewers,
      inviteViewerAsCohost,
      acceptInvite,
      declineInvite,
      removeCohost,
      displayMenu,
      highlightMenu,
      removeMenu,
      placeOrder,
      openHighlightedProduct,
      shiftEmojiEvent,
      setInputText: (value: string) => dispatch({ type: 'PATCH', payload: { inputText: value } }),
      setInputFocused: (value: boolean) => dispatch({ type: 'PATCH', payload: { inputFocused: value } }),
      setCommentReply: (value: any) => dispatch({ type: 'PATCH', payload: { commentReply: value } }),
      setSelectedRemoteUser: (value: any) => dispatch({ type: 'PATCH', payload: { selectedRemoteUser: value } }),
      setShowFollowPopup: (value: boolean) => dispatch({ type: 'PATCH', payload: { showFollowPopup: value } }),
      setFollowed: (value: boolean) => dispatch({ type: 'PATCH', payload: { followed: value } }),
      setRemoveGuestId: (value: any) => dispatch({ type: 'PATCH', payload: { removeGuestId: value } }),
    },
  };
};
