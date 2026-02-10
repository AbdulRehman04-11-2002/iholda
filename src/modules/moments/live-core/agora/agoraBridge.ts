import {
  AudienceLatencyLevelType,
  ChannelProfileType,
  ClientRoleType,
  createAgoraRtcEngine,
  IRtcEngine,
} from 'react-native-agora';
import { PermissionsAndroid, Platform } from 'react-native';
import { AgoraRemoteUser } from '../types';

interface AgoraBridgeInitParams {
  appId: string;
  isViewer: boolean;
  onJoined: () => void;
  onRemoteUserJoined: (user: AgoraRemoteUser) => void;
  onRemoteUserLeft: (user: AgoraRemoteUser) => void;
  onError: (error: string) => void;
  onTokenWillExpire: () => void;
}

interface JoinChannelParams {
  token: string;
  channelName: string;
  userId: string;
  isViewer: boolean;
}

const ensurePermissions = async () => {
  if (Platform.OS !== 'android') return true;

  const granted = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    PermissionsAndroid.PERMISSIONS.CAMERA,
  ]);

  return (
    granted[PermissionsAndroid.PERMISSIONS.CAMERA] === 'granted' &&
    granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === 'granted'
  );
};

export class AgoraBridge {
  private engine?: IRtcEngine;

  private released = false;

  async initialize(params: AgoraBridgeInitParams): Promise<boolean> {
    const permissionGranted = await ensurePermissions();
    if (!permissionGranted) {
      params.onError('Camera/Microphone permission required');
      return false;
    }

    this.leaveAndDestroy();

    this.released = false;
    this.engine = createAgoraRtcEngine();
    this.engine.initialize({ appId: params.appId });

    this.engine.addListener('onJoinChannelSuccess', () => {
      this.engine?.enableVideo();

      if (params.isViewer) {
        this.engine?.muteLocalAudioStream(true);
        this.engine?.muteLocalVideoStream(true);
      } else {
        this.engine?.enableLocalVideo(true);
        this.engine?.muteLocalVideoStream(false);
        this.engine?.muteLocalAudioStream(false);

        this.engine?.setVideoEncoderConfiguration({
          dimensions: { width: 640, height: 360 },
          frameRate: 15,
          bitrate: 800,
          orientationMode: 0,
        });
      }

      params.onJoined();
    });

    this.engine.addListener('onUserJoined', (_, uid) => {
      const remoteInfo = this.engine?.getUserInfoByUid(uid);
      params.onRemoteUserJoined({ uid, userAccount: remoteInfo?.userAccount });
    });

    this.engine.addListener('onUserOffline', (_, uid) => {
      const remoteInfo = this.engine?.getUserInfoByUid(uid);
      params.onRemoteUserLeft({ uid, userAccount: remoteInfo?.userAccount });
    });

    this.engine.addListener('onError', (error, message) => {
      params.onError(message ? `${error}:${message}` : `${error}`);
    });

    this.engine.addListener('onRequestToken', () => {
      params.onTokenWillExpire();
    });

    this.engine.addListener('onTokenPrivilegeWillExpire', () => {
      params.onTokenWillExpire();
    });

    if (!params.isViewer) {
      this.engine.startPreview();
    }

    return true;
  }

  joinChannel(params: JoinChannelParams): number {
    if (!this.engine) return -1;

    this.engine.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);

    const roleType = params.isViewer
      ? ClientRoleType.ClientRoleAudience
      : ClientRoleType.ClientRoleBroadcaster;

    return this.engine.joinChannelWithUserAccount(params.token, params.channelName, params.userId, {
      clientRoleType: roleType,
      audienceLatencyLevel: AudienceLatencyLevelType.AudienceLatencyLevelUltraLowLatency,
      publishCameraTrack: !params.isViewer,
      publishMicrophoneTrack: !params.isViewer,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
  }

  renewToken(token: string) {
    this.engine?.renewToken(token);
  }

  switchToBroadcaster() {
    if (!this.engine) return;

    this.engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
    this.engine.updateChannelMediaOptions({
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      publishCameraTrack: true,
      publishMicrophoneTrack: true,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });

    this.engine.enableVideo();
    this.engine.enableLocalVideo(true);
    this.engine.muteLocalVideoStream(false);
    this.engine.muteLocalAudioStream(false);
    this.engine.startPreview();
  }

  setCameraEnabled(enabled: boolean) {
    if (!this.engine) return;

    if (enabled) {
      this.engine.enableLocalVideo(true);
      this.engine.muteLocalVideoStream(false);
      return;
    }

    this.engine.enableLocalVideo(false);
  }

  setMicEnabled(enabled: boolean) {
    this.engine?.muteLocalAudioStream(!enabled);
  }

  leaveAndDestroy() {
    if (this.released) return;

    try {
      this.engine?.leaveChannel();
    } catch {}

    try {
      this.engine?.removeAllListeners();
    } catch {}

    try {
      this.engine?.release?.(true);
    } catch {}

    this.engine = undefined;
    this.released = true;
  }
}
