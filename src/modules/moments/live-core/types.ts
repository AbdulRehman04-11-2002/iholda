export type LiveSessionRole = 'viewer' | 'host';

export type LiveSessionPhase = 'idle' | 'joining' | 'joined' | 'leaving' | 'ended' | 'error';

export type AgoraTokenRole = 'publisher' | 'subscriber';

export interface LiveUser {
  _id: string;
  userName?: string;
  photo?: string;
  [key: string]: unknown;
}

export interface LiveActivity {
  _id?: string;
  id?: string;
  type?: string;
  user?: LiveUser;
  [key: string]: unknown;
}

export interface LiveCoHostRaw {
  user?: string;
  cowriesCount?: number;
  [key: string]: unknown;
}

export interface LiveSnapshotRaw {
  createdBy?: string;
  cowriesCount?: number;
  likeCount?: number;
  coHosts?: LiveCoHostRaw[];
  activities?: LiveActivity[];
  users?: LiveUser[];
  [key: string]: unknown;
}

export interface LiveActivitiesPayload {
  createdBy?: string;
  likeCount?: number;
  cowriesCount?: number;
  activities?: LiveActivity[];
  [key: string]: unknown;
}

export interface LiveParticipant {
  user: LiveUser;
  isHost: boolean;
  isCohost: boolean;
  cowriesCount: number;
}

export interface LiveSnapshot {
  hostId?: string;
  host?: LiveUser;
  participantsById: Record<string, LiveParticipant>;
  cohostIds: string[];
  viewerIds: string[];
  activities: LiveActivity[];
  likeCount: number;
  cowriesByUserId: Record<string, number>;
  raw: LiveSnapshotRaw;
}

export interface AgoraRemoteUser {
  uid: number;
  userAccount?: string;
}

export interface LiveSessionState {
  phase: LiveSessionPhase;
  role: LiveSessionRole;
  isJoined: boolean;
  joinInFlight: boolean;
  tokenRefreshInFlight: boolean;
  cleanupDone: boolean;
  isCameraEnabled: boolean;
  isMicEnabled: boolean;
  activeToken?: string;
  latestError?: string;
  snapshot?: LiveSnapshot;
  activitiesPayload?: LiveActivitiesPayload;
  remoteUsers: AgoraRemoteUser[];
  selectedRemoteUid?: number;
  activityFeed: LiveActivity[];
  likeCount: number;
  cowriesCount: number;
  scoreUserId?: string;
  streamEnded: boolean;
}

export type LiveSessionAction =
  | { type: 'SESSION_BOOTSTRAP'; payload: { role: LiveSessionRole; token?: string } }
  | {
      type: 'SOCKET_STREAM_UPDATED';
      payload: {
        snapshot: LiveSnapshot;
        likeCount?: number;
        cowriesCount?: number;
      };
    }
  | { type: 'SOCKET_STREAM_ENDED' }
  | { type: 'AGORA_JOINING' }
  | { type: 'AGORA_JOINED' }
  | { type: 'AGORA_USER_JOINED'; payload: AgoraRemoteUser }
  | { type: 'AGORA_USER_LEFT'; payload: { uid: number; userAccount?: string } }
  | { type: 'SELECT_REMOTE_UID'; payload?: number }
  | { type: 'SET_CAMERA_ENABLED'; payload: boolean }
  | { type: 'SET_MIC_ENABLED'; payload: boolean }
  | { type: 'ROLE_SWITCHED_TO_COHOST'; payload?: { token?: string } }
  | { type: 'TOKEN_REFRESH_STARTED' }
  | { type: 'TOKEN_REFRESH_COMPLETED'; payload?: { token?: string } }
  | { type: 'LEAVE_REQUESTED' }
  | { type: 'LEAVE_COMPLETED' }
  | { type: 'ERROR_REPORTED'; payload: string }
  | { type: 'ACTIVITY_PUSHED'; payload: LiveActivity }
  | { type: 'ACTIVITIES_PAYLOAD_UPDATED'; payload: LiveActivitiesPayload }
  | { type: 'LIKE_UPDATED'; payload: number }
  | { type: 'COWRIES_UPDATED'; payload: number }
  | { type: 'SET_SCORE_USER'; payload?: string }
  | { type: 'STREAM_ENDED_ACKNOWLEDGED' };

export interface LiveSessionDerived {
  host?: LiveUser;
  hostId?: string;
  cohosts: LiveUser[];
  viewers: LiveUser[];
  visibleParticipantCount: number;
  selectedRemote?: AgoraRemoteUser;
  scoreUserCowries: number;
}
