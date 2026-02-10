import {
  LiveSessionAction,
  LiveSessionDerived,
  LiveSessionRole,
  LiveSessionState,
} from './types';

export const createInitialLiveSessionState = (
  role: LiveSessionRole,
  token?: string
): LiveSessionState => ({
  phase: 'idle',
  role,
  isJoined: false,
  joinInFlight: false,
  tokenRefreshInFlight: false,
  cleanupDone: false,
  isCameraEnabled: role === 'host',
  isMicEnabled: role === 'host',
  activeToken: token,
  latestError: undefined,
  snapshot: undefined,
  activitiesPayload: undefined,
  remoteUsers: [],
  selectedRemoteUid: undefined,
  activityFeed: [],
  likeCount: 0,
  cowriesCount: 0,
  scoreUserId: undefined,
  streamEnded: false,
});

export const liveSessionReducer = (
  state: LiveSessionState,
  action: LiveSessionAction
): LiveSessionState => {
  switch (action.type) {
    case 'SESSION_BOOTSTRAP':
      return {
        ...state,
        role: action.payload.role,
        activeToken: action.payload.token ?? state.activeToken,
      };

    case 'SOCKET_STREAM_UPDATED': {
      const hostId = action.payload.snapshot.hostId;
      return {
        ...state,
        snapshot: action.payload.snapshot,
        likeCount:
          typeof action.payload.likeCount === 'number'
            ? action.payload.likeCount
            : action.payload.snapshot.likeCount,
        cowriesCount:
          typeof action.payload.cowriesCount === 'number'
            ? action.payload.cowriesCount
            : state.cowriesCount,
        scoreUserId: state.scoreUserId ?? hostId,
      };
    }

    case 'SOCKET_STREAM_ENDED':
      return {
        ...state,
        streamEnded: true,
        phase: 'ended',
      };

    case 'AGORA_JOINING':
      return {
        ...state,
        joinInFlight: true,
        phase: 'joining',
      };

    case 'AGORA_JOINED':
      return {
        ...state,
        isJoined: true,
        joinInFlight: false,
        phase: 'joined',
        isCameraEnabled: state.role === 'host',
        isMicEnabled: state.role === 'host',
      };

    case 'AGORA_USER_JOINED': {
      const exists = state.remoteUsers.some(user => user.uid === action.payload.uid);
      if (exists) return state;

      return {
        ...state,
        remoteUsers: [...state.remoteUsers, action.payload],
        selectedRemoteUid:
          state.selectedRemoteUid ?? (state.role === 'viewer' ? action.payload.uid : undefined),
      };
    }

    case 'AGORA_USER_LEFT': {
      const remoteUsers = state.remoteUsers.filter(user => user.uid !== action.payload.uid);
      const selectedRemoteUid =
        state.selectedRemoteUid === action.payload.uid ? undefined : state.selectedRemoteUid;

      let snapshot = state.snapshot;
      if (action.payload.userAccount && snapshot) {
        const remainingCohostIds = snapshot.cohostIds.filter(id => id !== action.payload.userAccount);
        if (remainingCohostIds.length !== snapshot.cohostIds.length) {
          snapshot = {
            ...snapshot,
            cohostIds: remainingCohostIds,
            participantsById: Object.fromEntries(
              Object.entries(snapshot.participantsById).filter(
                ([id]) => id !== action.payload.userAccount
              )
            ),
          };
        }
      }

      return {
        ...state,
        remoteUsers,
        selectedRemoteUid,
        snapshot,
      };
    }

    case 'SELECT_REMOTE_UID':
      return {
        ...state,
        selectedRemoteUid: action.payload,
      };

    case 'SET_CAMERA_ENABLED':
      return {
        ...state,
        isCameraEnabled: action.payload,
      };

    case 'SET_MIC_ENABLED':
      return {
        ...state,
        isMicEnabled: action.payload,
      };

    case 'ROLE_SWITCHED_TO_COHOST':
      return {
        ...state,
        role: 'host',
        activeToken: action.payload?.token ?? state.activeToken,
        isCameraEnabled: true,
        isMicEnabled: true,
      };

    case 'TOKEN_REFRESH_STARTED':
      return {
        ...state,
        tokenRefreshInFlight: true,
      };

    case 'TOKEN_REFRESH_COMPLETED':
      return {
        ...state,
        tokenRefreshInFlight: false,
        activeToken: action.payload?.token ?? state.activeToken,
      };

    case 'LEAVE_REQUESTED':
      return {
        ...state,
        phase: 'leaving',
      };

    case 'LEAVE_COMPLETED':
      return {
        ...state,
        phase: 'idle',
        isJoined: false,
        joinInFlight: false,
        cleanupDone: true,
        remoteUsers: [],
        selectedRemoteUid: undefined,
      };

    case 'ERROR_REPORTED':
      return {
        ...state,
        phase: 'error',
        latestError: action.payload,
        joinInFlight: false,
      };

    case 'ACTIVITY_PUSHED':
      return {
        ...state,
        activityFeed: [...state.activityFeed, action.payload],
      };

    case 'ACTIVITIES_PAYLOAD_UPDATED':
      return {
        ...state,
        activitiesPayload: action.payload,
      };

    case 'LIKE_UPDATED':
      return {
        ...state,
        likeCount: action.payload,
      };

    case 'COWRIES_UPDATED':
      return {
        ...state,
        cowriesCount: action.payload,
      };

    case 'SET_SCORE_USER':
      return {
        ...state,
        scoreUserId: action.payload,
      };

    case 'STREAM_ENDED_ACKNOWLEDGED':
      return {
        ...state,
        streamEnded: false,
      };

    default:
      return state;
  }
};

export const deriveLiveSessionState = (state: LiveSessionState): LiveSessionDerived => {
  const snapshot = state.snapshot;
  const participants = snapshot ? Object.values(snapshot.participantsById) : [];

  const host = snapshot?.host;
  const hostId = snapshot?.hostId;
  const cohosts = participants
    .filter(item => item.isCohost)
    .map(item => item.user)
    .filter(user => user._id !== hostId);
  const viewers = participants.filter(item => !item.isHost && !item.isCohost).map(item => item.user);

  const selectedRemote = state.remoteUsers.find(user => user.uid === state.selectedRemoteUid);
  const scoreUserId = state.scoreUserId ?? hostId;
  const scoreUserCowries = scoreUserId ? snapshot?.cowriesByUserId[scoreUserId] ?? 0 : 0;

  return {
    host,
    hostId,
    cohosts,
    viewers,
    visibleParticipantCount: viewers.length + cohosts.length,
    selectedRemote,
    scoreUserCowries,
  };
};
