import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import { appId as defaultAgoraAppId } from '../../../../utils/constants';
import { normalizeLiveSnapshot } from '../normalize';
import {
  createInitialLiveSessionState,
  deriveLiveSessionState,
  liveSessionReducer,
} from '../reducer';
import { AgoraBridge } from '../agora/agoraBridge';
import {
  emitComment,
  emitCowries,
  emitDisplayMenu,
  emitGetActivities,
  emitJoin,
  emitLeave as emitLeaveEvent,
  emitLike,
  emitRequestCohost,
  subscribeSessionEvents,
} from '../socket/liveSocketBridge';
import { AgoraTokenRole, LiveSessionRole } from '../types';

interface RequestAgoraTokenInput {
  channelName: string;
  role: AgoraTokenRole;
  userId?: string;
}

interface UseLiveSessionCoreCallbacks {
  onInviteCohost?: (data: any) => void;
  onRequestCohost?: (data: any) => void;
  onCowries?: (data: any) => void;
  onActivities?: (data: any) => void;
  onSessionError?: (message: string) => void;
}

interface UseLiveSessionCoreParams {
  appId?: string;
  channelName?: string;
  userId?: string;
  initialRole: LiveSessionRole;
  initialToken?: string;
  mode: 'casual' | 'sell';
  requestAgoraToken: (input: RequestAgoraTokenInput) => Promise<string | undefined>;
  onTokenUpdated?: (token: string) => void;
  callbacks?: UseLiveSessionCoreCallbacks;
}

const roleToAgoraTokenRole = (role: LiveSessionRole): AgoraTokenRole =>
  role === 'viewer' ? 'subscriber' : 'publisher';

export const useLiveSessionCore = ({
  appId = defaultAgoraAppId,
  channelName,
  userId,
  initialRole,
  initialToken,
  mode,
  requestAgoraToken,
  onTokenUpdated,
  callbacks,
}: UseLiveSessionCoreParams) => {
  const [state, dispatch] = useReducer(
    liveSessionReducer,
    createInitialLiveSessionState(initialRole, initialToken)
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  const agoraRef = useRef<AgoraBridge | null>(null);
  const joinInFlightRef = useRef(false);
  const tokenRefreshInFlightRef = useRef(false);
  const cleanupInFlightRef = useRef(false);

  useEffect(() => {
    dispatch({ type: 'SESSION_BOOTSTRAP', payload: { role: initialRole, token: initialToken } });
  }, [initialRole, initialToken]);

  const reportError = useCallback(
    (message: string) => {
      dispatch({ type: 'ERROR_REPORTED', payload: message });
      callbacks?.onSessionError?.(message);
    },
    [callbacks]
  );

  const requestToken = useCallback(
    async (role: LiveSessionRole) => {
      if (!channelName) return undefined;

      const token = await requestAgoraToken({
        channelName,
        role: roleToAgoraTokenRole(role),
        userId,
      });

      if (token) {
        onTokenUpdated?.(token);
        dispatch({ type: 'TOKEN_REFRESH_COMPLETED', payload: { token } });
      }

      return token;
    },
    [channelName, onTokenUpdated, requestAgoraToken, userId]
  );

  const renewToken = useCallback(async () => {
    if (tokenRefreshInFlightRef.current) return;
    tokenRefreshInFlightRef.current = true;
    dispatch({ type: 'TOKEN_REFRESH_STARTED' });

    try {
      const token = await requestToken(stateRef.current.role);
      if (!token) {
        dispatch({ type: 'TOKEN_REFRESH_COMPLETED' });
        return;
      }
      agoraRef.current?.renewToken(token);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to refresh Agora token';
      reportError(message);
    } finally {
      tokenRefreshInFlightRef.current = false;
      dispatch({ type: 'TOKEN_REFRESH_COMPLETED' });
    }
  }, [reportError, requestToken]);

  const initializeAgoraAndJoin = useCallback(
    async (token: string) => {
      if (!channelName || !userId) return;
      if (joinInFlightRef.current || stateRef.current.isJoined) return;

      joinInFlightRef.current = true;
      dispatch({ type: 'AGORA_JOINING' });

      try {
        if (!agoraRef.current) {
          agoraRef.current = new AgoraBridge();
        }

        const isViewer = stateRef.current.role === 'viewer';
        const initialized = await agoraRef.current.initialize({
          appId,
          isViewer,
          onJoined: () => {
            joinInFlightRef.current = false;
            dispatch({ type: 'AGORA_JOINED' });
          },
          onRemoteUserJoined: user => {
            dispatch({ type: 'AGORA_USER_JOINED', payload: user });
          },
          onRemoteUserLeft: user => {
            dispatch({ type: 'AGORA_USER_LEFT', payload: user });
          },
          onError: message => {
            reportError(message);
          },
          onTokenWillExpire: () => {
            void renewToken();
          },
        });

        if (!initialized) {
          joinInFlightRef.current = false;
          return;
        }

        const joinResult = agoraRef.current.joinChannel({
          token,
          channelName,
          userId,
          isViewer,
        });

        if (joinResult !== 0) {
          joinInFlightRef.current = false;
          reportError(`Failed to join channel (code: ${joinResult})`);
        }
      } catch (error) {
        joinInFlightRef.current = false;
        const message = error instanceof Error ? error.message : 'Error joining channel';
        reportError(message);
      }
    },
    [appId, channelName, reportError, renewToken, userId]
  );

  const cleanupSession = useCallback(
    async (emitLeaveEventToSocket = true) => {
      if (cleanupInFlightRef.current) return;
      cleanupInFlightRef.current = true;

      dispatch({ type: 'LEAVE_REQUESTED' });

      try {
        if (emitLeaveEventToSocket) {
          emitLeaveEvent({ channelName, userId });
        }
      } catch {}

      try {
        agoraRef.current?.leaveAndDestroy();
      } catch {}
      joinInFlightRef.current = false;
      tokenRefreshInFlightRef.current = false;

      dispatch({ type: 'LEAVE_COMPLETED' });
    },
    [channelName, userId]
  );

  const transitionViewerToCohost = useCallback(async () => {
    if (!channelName) return;
    if (stateRef.current.role !== 'viewer') return;

    try {
      const token = await requestToken('host');
      if (!token) {
        reportError('Failed to get publisher token for cohost');
        return;
      }

      agoraRef.current?.renewToken(token);
      agoraRef.current?.switchToBroadcaster();
      dispatch({ type: 'ROLE_SWITCHED_TO_COHOST', payload: { token } });
      dispatch({ type: 'SET_CAMERA_ENABLED', payload: true });
      dispatch({ type: 'SET_MIC_ENABLED', payload: true });

      emitJoin({ channelName, userId });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error transitioning to cohost';
      reportError(message);
    }
  }, [channelName, reportError, requestToken, userId]);

  useEffect(() => {
    if (!channelName || !userId) return;

    const unsubscribe = subscribeSessionEvents(
      {
        channelName,
        userId,
      },
      {
        onJoinStream: async payload => {
          const snapshot = normalizeLiveSnapshot(payload ?? {});
          dispatch({
            type: 'SOCKET_STREAM_UPDATED',
            payload: {
              snapshot,
              likeCount: typeof payload?.likeCount === 'number' ? payload.likeCount : undefined,
              cowriesCount:
                typeof payload?.cowriesCount === 'number' ? payload.cowriesCount : undefined,
            },
          });

          if (stateRef.current.isJoined || joinInFlightRef.current) return;

          const token = stateRef.current.activeToken ?? (await requestToken(stateRef.current.role));
          if (!token) {
            reportError('Missing Agora token');
            return;
          }

          await initializeAgoraAndJoin(token);

          emitGetActivities(channelName);
          if (mode === 'sell') {
            emitDisplayMenu(channelName);
          }
        },
        onLeaveStream: payload => {
          const snapshot = normalizeLiveSnapshot(payload ?? {});
          dispatch({ type: 'SOCKET_STREAM_UPDATED', payload: { snapshot } });

          if (stateRef.current.role === 'viewer') {
            dispatch({ type: 'SOCKET_STREAM_ENDED' });
            return;
          }

          void cleanupSession(false);
        },
        onEndStream: () => {
          if (stateRef.current.role === 'viewer') {
            dispatch({ type: 'SOCKET_STREAM_ENDED' });
            return;
          }

          void cleanupSession(false);
        },
        onLike: payload => {
          if (typeof payload?.likeCount === 'number') {
            dispatch({ type: 'LIKE_UPDATED', payload: payload.likeCount });
          }
          dispatch({ type: 'ACTIVITY_PUSHED', payload });
        },
        onComment: payload => {
          dispatch({ type: 'ACTIVITY_PUSHED', payload });
        },
        onActivities: payload => {
          dispatch({ type: 'ACTIVITIES_PAYLOAD_UPDATED', payload });
          callbacks?.onActivities?.(payload);
        },
        onCowries: payload => {
          if (typeof payload?.cowriesCount === 'number') {
            dispatch({ type: 'COWRIES_UPDATED', payload: payload.cowriesCount });
          }
          dispatch({ type: 'ACTIVITY_PUSHED', payload });
          callbacks?.onCowries?.(payload);
        },
        onInviteCohost: data => {
          callbacks?.onInviteCohost?.(data);
        },
        onRequestCohost: data => {
          callbacks?.onRequestCohost?.(data);
        },
        onAcceptRequest: () => {
          void transitionViewerToCohost();
        },
      }
    );

    emitJoin({ channelName, userId });

    return () => {
      unsubscribe();
      void cleanupSession(true);
    };
  }, [
    callbacks,
    channelName,
    cleanupSession,
    initializeAgoraAndJoin,
    mode,
    reportError,
    requestToken,
    transitionViewerToCohost,
    userId,
  ]);

  const derived = useMemo(() => deriveLiveSessionState(state), [state]);

  const commands = useMemo(
    () => ({
      leaveSession: async () => {
        await cleanupSession(true);
      },
      requestJoinAsCohost: () => {
        emitRequestCohost(channelName, userId);
      },
      refreshActivities: () => {
        emitGetActivities(channelName);
      },
      sendComment: (text?: string) => {
        emitComment(channelName, userId, text);
        emitGetActivities(channelName);
      },
      sendLike: () => {
        emitLike(channelName, userId);
        emitGetActivities(channelName);
      },
      sendCowries: (gift?: string, hostId?: string) => {
        emitCowries(channelName, userId, gift, hostId);
      },
      selectRemoteUid: (uid?: number) => {
        dispatch({ type: 'SELECT_REMOTE_UID', payload: uid });
      },
      setScoreUser: (id?: string) => {
        dispatch({ type: 'SET_SCORE_USER', payload: id });
      },
      toggleCamera: (enabled: boolean) => {
        agoraRef.current?.setCameraEnabled(enabled);
        dispatch({ type: 'SET_CAMERA_ENABLED', payload: enabled });
      },
      toggleMic: (enabled: boolean) => {
        agoraRef.current?.setMicEnabled(enabled);
        dispatch({ type: 'SET_MIC_ENABLED', payload: enabled });
      },
      acknowledgeStreamEnded: () => {
        dispatch({ type: 'STREAM_ENDED_ACKNOWLEDGED' });
      },
      promoteToCohost: async () => {
        await transitionViewerToCohost();
      },
    }),
    [channelName, cleanupSession, transitionViewerToCohost, userId]
  );

  return {
    state,
    derived,
    commands,
  };
};
