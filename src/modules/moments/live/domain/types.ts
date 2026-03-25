export type LiveMode = 'casual' | 'sell';

export type UnifiedLiveSource = 'countdown' | 'feed' | 'activity' | 'deeplink';

export type UnifiedLiveParams = {
  mode: LiveMode;
  isViewer?: boolean;
  tokenOfAgora?: string;
  mainHost?: boolean;
  menuID?: string;
  source?: UnifiedLiveSource;
};

export type LiveRole = 'publisher' | 'subscriber';

export type LiveCapabilities = {
  cohost: boolean;
  catalog: boolean;
  salesActions: boolean;
};

export type LiveSessionStatus = 'idle' | 'joining' | 'joined' | 'leaving' | 'ended' | 'error';

export type LiveRemoteUser = {
  uid: number;
  userAccount?: string;
};

export type LiveEmojiEvent = {
  emoji: string;
  userId?: string;
  at: number;
};

export type LiveOrderEvent = {
  type: 'placed' | 'updated' | 'cancelled';
  payload: any;
};

export type LiveGiftEvent = {
  gift: string;
  sender: { name: string; photo: string };
  cowriesGifted: number;
};

export type LiveModalState = {
  liveRequest: boolean;
  share: boolean;
  endLive: boolean;
  joinLive: boolean;
  requestSent: boolean;
  inviteCohost: boolean;
  streamEnded: boolean;
  browseItems: boolean;
  sellBrowse: boolean;
  foodProduct: boolean;
  removeGuest: boolean;
  gift: boolean;
};

export type LiveSessionRuntimeState = {
  mode: LiveMode;
  isViewer: boolean;
  status: LiveSessionStatus;
  channelName: string | null;
  streamToken: string | null;
  streamEnded: boolean;

  isJoined: boolean;
  isMicEnabled: boolean;
  isCameraEnabled: boolean;
  remoteUids: LiveRemoteUser[];
  selectedRemoteUser: LiveRemoteUser | null;
  remoteVideoMutedMap: Record<number, boolean>;
  remoteAudioMutedMap: Record<number, boolean>;

  viewerCount: number | null;
  likeCount: number;
  activities: any[];

  host: any | null;
  cohosts: any[];
  users: any[];

  inputText: string;
  inputFocused: boolean;
  commentReply: any | null;

  followed: boolean;
  showFollowPopup: boolean;
  inviteData: any | null;
  removeGuestId: any | null;
  pendingCohostRequests: any[];
  pendingCohostRequestsCount: number;
  streamViewers: any[];
  emojiEvents: LiveEmojiEvent[];
  orderEvent: LiveOrderEvent | null;
  giftEvent: LiveGiftEvent | null;

  menus: any[];
  highlightMenuId: string | null;
  highlightedItem: any | null;

  modals: LiveModalState;
  errorMessage: string | null;
};
