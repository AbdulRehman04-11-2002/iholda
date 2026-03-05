import {
  AudienceLatencyLevelType,
  ChannelProfileType,
  ClientRoleType,
  createAgoraRtcEngine,
  IRtcEngine,
} from 'react-native-agora';

import { appId } from '../../../../utils/constants';

export type AgoraJoinOptions = {
  channelName: string;
  token: string;
  userAccount: string;
  isViewer: boolean;
};

type AgoraEventName = Parameters<IRtcEngine['addListener']>[0];
type AgoraEventHandler = Parameters<IRtcEngine['addListener']>[1];

export type AgoraGateway = {
  getEngine: () => IRtcEngine | undefined;
  create: () => IRtcEngine;
  addListener: (event: AgoraEventName, handler: AgoraEventHandler) => void;
  removeAllListeners: () => void;
  join: (options: AgoraJoinOptions) => number | undefined;
  leave: () => void;
  renewToken: (token: string) => void;
  setViewerRole: () => void;
  setBroadcasterRole: () => void;
  setMicEnabled: (enabled: boolean) => void;
  setCameraEnabled: (enabled: boolean) => void;
  flipCamera: () => void;
  destroy: () => void;
};

export const createAgoraGateway = (): AgoraGateway => {
  let engine: IRtcEngine | undefined;

  const ensureEngine = () => {
    if (engine) {
      return engine;
    }

    engine = createAgoraRtcEngine();
    engine.initialize({ appId });
    engine.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);
    engine.enableVideo();

    return engine;
  };

  const join = ({ channelName, token, userAccount, isViewer }: AgoraJoinOptions) => {
    const current = ensureEngine();

    current.setClientRole(
      isViewer ? ClientRoleType.ClientRoleAudience : ClientRoleType.ClientRoleBroadcaster
    );

    const result = current.joinChannelWithUserAccount(token, channelName, userAccount, {
      channelProfile: ChannelProfileType.ChannelProfileLiveBroadcasting,
      clientRoleType: isViewer
        ? ClientRoleType.ClientRoleAudience
        : ClientRoleType.ClientRoleBroadcaster,
      publishCameraTrack: !isViewer,
      publishMicrophoneTrack: !isViewer,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
      audienceLatencyLevel: AudienceLatencyLevelType.AudienceLatencyLevelUltraLowLatency,
    });

    if (!isViewer) {
      current.startPreview();
    }

    return result;
  };

  const leave = () => {
    try {
      engine?.leaveChannel();
    } catch {}
  };

  const destroy = () => {
    try {
      engine?.leaveChannel();
    } catch {}

    try {
      engine?.removeAllListeners();
    } catch {}

    try {
      engine?.release?.(true);
    } catch {}

    engine = undefined;
  };

  const setViewerRole = () => {
    if (!engine) return;

    engine.setClientRole(ClientRoleType.ClientRoleAudience);
    engine.updateChannelMediaOptions({
      clientRoleType: ClientRoleType.ClientRoleAudience,
      publishCameraTrack: false,
      publishMicrophoneTrack: false,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
    engine.muteLocalVideoStream(true);
    engine.muteLocalAudioStream(true);
    engine.enableLocalVideo(false);
    engine.stopPreview?.();
  };

  const setBroadcasterRole = () => {
    if (!engine) return;

    engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
    engine.updateChannelMediaOptions({
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      publishCameraTrack: true,
      publishMicrophoneTrack: true,
      autoSubscribeAudio: true,
      autoSubscribeVideo: true,
    });
    engine.enableLocalVideo(true);
    engine.muteLocalVideoStream(false);
    engine.muteLocalAudioStream(false);
    engine.startPreview();
  };

  return {
    getEngine: () => engine,
    create: ensureEngine,
    addListener: (event, handler) => {
      ensureEngine().addListener(event, handler);
    },
    removeAllListeners: () => {
      try {
        engine?.removeAllListeners();
      } catch {}
    },
    join,
    leave,
    renewToken: (token: string) => {
      try {
        engine?.renewToken(token);
      } catch {}
    },
    setViewerRole,
    setBroadcasterRole,
    setMicEnabled: (enabled: boolean) => {
      try {
        engine?.muteLocalAudioStream(!enabled);
      } catch {}
    },
    setCameraEnabled: (enabled: boolean) => {
      try {
        engine?.enableLocalVideo(enabled);
        engine?.muteLocalVideoStream(!enabled);
      } catch {}
    },
    flipCamera: () => {
      try {
        engine?.switchCamera();
      } catch {}
    },
    destroy,
  };
};
