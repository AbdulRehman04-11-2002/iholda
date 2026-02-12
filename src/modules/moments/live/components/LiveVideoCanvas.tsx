import React, { useCallback, useMemo, useRef } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RtcSurfaceView } from 'react-native-agora';

import { LiveRemoteUser } from '../domain/types';

type LiveVideoCanvasProps = {
  isJoined: boolean;
  isViewer: boolean;
  isCameraEnabled: boolean;
  isMicEnabled: boolean;
  remoteUids: LiveRemoteUser[];
  selectedRemoteUser: LiveRemoteUser | null;
  remoteVideoMutedMap: Record<number, boolean>;
  remoteAudioMutedMap: Record<number, boolean>;
  host: any | null;
  cohosts: any[];
  userId?: string;
  onDoubleTap?: () => void;
  onSelectRemoteUser: (remote: LiveRemoteUser | null) => void;
  onPromptRemoveGuest: (guest: any) => void;
};

export const LiveVideoCanvas = ({
  isJoined,
  isViewer,
  isCameraEnabled,
  isMicEnabled,
  remoteUids,
  selectedRemoteUser,
  remoteVideoMutedMap,
  remoteAudioMutedMap,
  host,
  cohosts,
  userId,
  onDoubleTap,
  onSelectRemoteUser,
  onPromptRemoveGuest,
}: LiveVideoCanvasProps) => {
  const lastTapAtRef = useRef(0);
  const mainRemoteUser = selectedRemoteUser ?? (isViewer ? remoteUids[0] ?? null : null);
  const mainRemoteUid = mainRemoteUser?.uid;

  const handleTouchEnd = useCallback(() => {
    if (!onDoubleTap) {
      return;
    }

    const now = Date.now();
    if (now - lastTapAtRef.current <= 280) {
      lastTapAtRef.current = 0;
      onDoubleTap();
      return;
    }

    lastTapAtRef.current = now;
  }, [onDoubleTap]);

  const showMainCameraOff = useMemo(() => {
    if (!isJoined) return false;
    if (mainRemoteUser?.uid) {
      return Boolean(remoteVideoMutedMap[mainRemoteUser.uid]);
    }

    return !isViewer && !isCameraEnabled;
  }, [isCameraEnabled, isJoined, isViewer, mainRemoteUser, remoteVideoMutedMap]);

  const showMainAudioMuted = useMemo(() => {
    if (!isJoined) return false;
    if (mainRemoteUser?.uid) {
      return Boolean(remoteAudioMutedMap[mainRemoteUser.uid]);
    }

    return !isViewer && !isMicEnabled;
  }, [isJoined, isMicEnabled, isViewer, mainRemoteUser, remoteAudioMutedMap]);

  const tileUsers = useMemo(() => {
    const hostEntry = host ? [host] : [];
    return hostEntry.concat((cohosts || []).map(item => item?.user || item));
  }, [cohosts, host]);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} onTouchEnd={handleTouchEnd}>
      {isJoined ? (
        <>
          {isViewer ? (
            mainRemoteUser ? (
              <RtcSurfaceView canvas={{ uid: mainRemoteUser.uid }} style={{ flex: 1 }} />
            ) : (
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff' }}>Waiting for host video…</Text>
              </View>
            )
          ) : selectedRemoteUser ? (
            <RtcSurfaceView canvas={{ uid: selectedRemoteUser.uid }} style={{ flex: 1 }} />
          ) : isCameraEnabled ? (
            <RtcSurfaceView canvas={{ uid: 0 }} style={{ flex: 1 }} />
          ) : (
            <View style={{ flex: 1, backgroundColor: '#000' }} />
          )}
        </>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff' }}>Joining live…</Text>
        </View>
      )}

      {showMainCameraOff ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.45)',
          }}
        >
          <Ionicons name="videocam-off" color="#fff" size={40} />
          <Text style={{ color: '#fff', marginTop: 6 }}>Camera off</Text>
        </View>
      ) : null}

      {showMainAudioMuted ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 85,
            right: 14,
            borderRadius: 12,
            paddingHorizontal: 10,
            paddingVertical: 5,
            backgroundColor: 'rgba(0,0,0,0.55)',
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <Ionicons name="mic-off" color="#fff" size={14} />
          <Text style={{ color: '#fff', marginLeft: 4, fontSize: 11 }}>Muted</Text>
        </View>
      ) : null}

      {tileUsers?.length > 0 ? (
        <View style={{ position: 'absolute', top: 110, right: 10 }}>
          <FlatList
            data={tileUsers}
            keyExtractor={(item, idx) => `${item?._id || item?.id || idx}`}
            renderItem={({ item }) => {
              const account = item?._id;
              const remote = remoteUids.find(entry => entry.userAccount === account);
              const joinedUid = account === userId ? 0 : remote?.uid;

              const isMain =
                (selectedRemoteUser?.userAccount && selectedRemoteUser?.userAccount === account) ||
                (!selectedRemoteUser && !isViewer && account === userId) ||
                (isViewer && typeof mainRemoteUid === 'number' && remote?.uid === mainRemoteUid);

              if (isMain) return null;

              return (
                <TouchableOpacity
                  onPress={() => {
                    if (account === userId) {
                      onSelectRemoteUser(null);
                      return;
                    }

                    if (remote) {
                      onSelectRemoteUser(remote);
                    }
                  }}
                  onLongPress={() => {
                    if (host?._id === userId && account !== userId) {
                      onPromptRemoveGuest(item);
                    }
                  }}
                  style={{
                    width: 76,
                    height: 118,
                    borderRadius: 6,
                    overflow: 'hidden',
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: '#9ca3af',
                    backgroundColor: '#000',
                  }}
                >
                  {typeof joinedUid === 'number' ? (
                    <RtcSurfaceView
                      canvas={{ uid: joinedUid }}
                      style={{ width: 76, height: 118 }}
                    />
                  ) : (
                    <View style={{ width: 76, height: 118, backgroundColor: '#000' }} />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      ) : null}
    </View>
  );
};
