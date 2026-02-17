import { LiveMode, LiveSessionRuntimeState } from '../domain/types';

export type LiveSessionAction =
  | { type: 'PATCH'; payload: Partial<LiveSessionRuntimeState> }
  | { type: 'SET_MODAL'; payload: { key: keyof LiveSessionRuntimeState['modals']; value: boolean } }
  | { type: 'SET_ACTIVITIES'; payload: any[] }
  | { type: 'APPEND_ACTIVITIES'; payload: any[] }
  | { type: 'UPSERT_REMOTE_UID'; payload: { uid: number; userAccount?: string } }
  | { type: 'REMOVE_REMOTE_UID'; payload: number }
  | { type: 'SET_REMOTE_VIDEO_MUTED'; payload: { uid: number; muted: boolean } }
  | { type: 'SET_REMOTE_AUDIO_MUTED'; payload: { uid: number; muted: boolean } }
  | { type: 'SET_PARTICIPANTS'; payload: { host: any | null; cohosts: any[]; users: any[] } }
  | { type: 'SET_MENUS'; payload: any[] }
  | { type: 'SET_HIGHLIGHT_MENU'; payload: string | null }
  | { type: 'SET_PENDING_REQUESTS'; payload: any[] }
  | { type: 'SET_STREAM_VIEWERS'; payload: any[] }
  | { type: 'PUSH_EMOJI_EVENT'; payload: { emoji: string; userId?: string; at: number } }
  | { type: 'SHIFT_EMOJI_EVENT' }
  | {
      type: 'SET_ORDER_EVENT';
      payload: { type: 'placed' | 'updated' | 'cancelled'; payload: any } | null;
    };

const initialModalState: LiveSessionRuntimeState['modals'] = {
  liveRequest: false,
  share: false,
  endLive: false,
  joinLive: false,
  requestSent: false,
  inviteCohost: false,
  streamEnded: false,
  browseItems: false,
  sellBrowse: false,
  foodProduct: false,
  removeGuest: false,
};

export const createLiveSessionInitialState = (
  mode: LiveMode,
  isViewer: boolean,
  channelName: string | null,
  streamToken: string | null
): LiveSessionRuntimeState => ({
  mode,
  isViewer,
  status: 'idle',
  channelName,
  streamToken,
  streamEnded: false,

  isJoined: false,
  isMicEnabled: !isViewer,
  isCameraEnabled: !isViewer,
  remoteUids: [],
  selectedRemoteUser: null,
  remoteVideoMutedMap: {},
  remoteAudioMutedMap: {},

  viewerCount: null,
  likeCount: 0,
  activities: [],

  host: null,
  cohosts: [],
  users: [],

  inputText: '',
  inputFocused: false,
  commentReply: null,

  followed: false,
  showFollowPopup: false,
  inviteData: null,
  removeGuestId: null,
  pendingCohostRequests: [],
  streamViewers: [],
  emojiEvents: [],
  orderEvent: null,

  menus: [],
  highlightMenuId: null,
  highlightedItem: null,

  modals: initialModalState,
  errorMessage: null,
});

export const liveSessionReducer = (
  state: LiveSessionRuntimeState,
  action: LiveSessionAction
): LiveSessionRuntimeState => {
  switch (action.type) {
    case 'PATCH':
      return { ...state, ...action.payload };

    case 'SET_MODAL':
      return {
        ...state,
        modals: {
          ...state.modals,
          [action.payload.key]: action.payload.value,
        },
      };

    case 'SET_ACTIVITIES':
      return {
        ...state,
        activities: action.payload,
      };

    case 'APPEND_ACTIVITIES':
      return {
        ...state,
        activities: [...state.activities, ...action.payload],
      };

    case 'UPSERT_REMOTE_UID': {
      const existingIndex = state.remoteUids.findIndex(
        item =>
          item.uid === action.payload.uid ||
          (Boolean(action.payload.userAccount) && item.userAccount === action.payload.userAccount)
      );

      if (existingIndex >= 0) {
        const existing = state.remoteUids[existingIndex];
        const merged = {
          ...existing,
          ...action.payload,
          userAccount: action.payload.userAccount ?? existing.userAccount,
        };

        if (existing.uid === merged.uid && existing.userAccount === merged.userAccount) {
          return state;
        }

        const nextRemote = [...state.remoteUids];
        nextRemote[existingIndex] = merged;

        return {
          ...state,
          remoteUids: nextRemote,
          selectedRemoteUser:
            state.selectedRemoteUser?.uid === existing.uid ? merged : state.selectedRemoteUser,
        };
      }

      const nextRemote = [...state.remoteUids, action.payload];
      return {
        ...state,
        remoteUids: nextRemote,
        selectedRemoteUser:
          state.isViewer && !state.selectedRemoteUser ? action.payload : state.selectedRemoteUser,
      };
    }

    case 'REMOVE_REMOTE_UID': {
      const filtered = state.remoteUids.filter(item => item.uid !== action.payload);
      return {
        ...state,
        remoteUids: filtered,
        selectedRemoteUser:
          state.selectedRemoteUser?.uid === action.payload ? filtered[0] ?? null : state.selectedRemoteUser,
      };
    }

    case 'SET_REMOTE_VIDEO_MUTED':
      return {
        ...state,
        remoteVideoMutedMap: {
          ...state.remoteVideoMutedMap,
          [action.payload.uid]: action.payload.muted,
        },
      };

    case 'SET_REMOTE_AUDIO_MUTED':
      return {
        ...state,
        remoteAudioMutedMap: {
          ...state.remoteAudioMutedMap,
          [action.payload.uid]: action.payload.muted,
        },
      };

    case 'SET_PARTICIPANTS':
      return {
        ...state,
        host: action.payload.host,
        cohosts: action.payload.cohosts,
        users: action.payload.users,
      };

    case 'SET_MENUS':
      return {
        ...state,
        menus: action.payload,
        highlightedItem:
          state.highlightMenuId && Array.isArray(action.payload)
            ? action.payload.find(item => item?._id === state.highlightMenuId) ?? null
            : state.highlightedItem,
      };

    case 'SET_HIGHLIGHT_MENU':
      return {
        ...state,
        highlightMenuId: action.payload,
        highlightedItem: action.payload
          ? state.menus.find(item => item?._id === action.payload) ?? null
          : null,
      };

    case 'SET_PENDING_REQUESTS':
      return {
        ...state,
        pendingCohostRequests: Array.isArray(action.payload) ? action.payload : [],
      };

    case 'SET_STREAM_VIEWERS':
      return {
        ...state,
        streamViewers: Array.isArray(action.payload) ? action.payload : [],
      };

    case 'PUSH_EMOJI_EVENT':
      return {
        ...state,
        emojiEvents: [...state.emojiEvents, action.payload].slice(-24),
      };

    case 'SHIFT_EMOJI_EVENT':
      return {
        ...state,
        emojiEvents: state.emojiEvents.slice(1),
      };

    case 'SET_ORDER_EVENT':
      return {
        ...state,
        orderEvent: action.payload,
      };

    default:
      return state;
  }
};
