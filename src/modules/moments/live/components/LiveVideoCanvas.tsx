import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { RtcSurfaceView } from 'react-native-agora';
import LottieView from 'lottie-react-native';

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
  onFlipCamera?: () => void;
  onSelectRemoteUser: (remote: LiveRemoteUser | null) => void;
  onPromptRemoveGuest: (guest: any) => void;
};

const toIdString = (value: any): string => {
  if (!value) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);

  return String(
    value?._id ??
      value?.id ??
      value?.userId ??
      value?.userAccount ??
      value?.user?._id ??
      value?.coHostId ??
      value?.cohostId ??
      ''
  );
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
  onFlipCamera,
  onSelectRemoteUser,
  onPromptRemoveGuest,
}: LiveVideoCanvasProps) => {
  const lastTapAtRef = useRef(0);
  const heartHideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [heartAnimationKey, setHeartAnimationKey] = useState(0);
  const mainRemoteUser = selectedRemoteUser ?? (isViewer ? remoteUids[0] ?? null : null);
  const mainRemoteUid = mainRemoteUser?.uid;
  const currentUserId = toIdString(userId);

  useEffect(() => {
    return () => {
      if (heartHideTimeoutRef.current) {
        clearTimeout(heartHideTimeoutRef.current);
      }
    };
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!onDoubleTap) {
      return;
    }

    const now = Date.now();
    if (now - lastTapAtRef.current <= 280) {
      lastTapAtRef.current = 0;
      onDoubleTap();
      setHeartAnimationKey(prev => prev + 1);
      setShowHeartAnimation(true);
      if (heartHideTimeoutRef.current) {
        clearTimeout(heartHideTimeoutRef.current);
      }
      heartHideTimeoutRef.current = setTimeout(() => {
        setShowHeartAnimation(false);
      }, 2000);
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
    const participants: Array<{ role: 'host' | 'cohost'; user: any }> = [];

    if (host) {
      participants.push({
        role: 'host',
        user: host?.user || host,
      });
    }

    (cohosts || []).forEach((entry: any) => {
      participants.push({
        role: 'cohost',
        user: entry?.user || entry,
      });
    });

    return participants;
  }, [cohosts, host]);

  const hostId = useMemo(
    () => toIdString(host?._id ?? host?.user?._id ?? host?.createdBy ?? host?.id ?? host),
    [host]
  );

  const isHostUser = Boolean(hostId) && hostId === currentUserId;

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

      {showHeartAnimation ? (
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
          }}
        >
          <LottieView
            key={heartAnimationKey}
            source={require('../../../../../assets/animation/heart.json')}
            autoPlay
            loop={false}
            style={{ width: 180, height: 180 }}
          />
        </View>
      ) : null}

      {tileUsers?.length > 0 ? (
        <View style={{ position: 'absolute', top: 110, right: 10 }}>
          <FlatList
            data={tileUsers}
            keyExtractor={(item, idx) => `${item?.role}-${toIdString(item?.user)}-${idx}`}
            renderItem={({ item: tile }) => {
              const participant = tile?.user;
              const account = toIdString(participant);
              const remote = remoteUids.find(
                entry => toIdString(entry?.userAccount) === account
              );
              const joinedUid = account === currentUserId ? 0 : remote?.uid;

              const isMain =
                (selectedRemoteUser?.userAccount &&
                  toIdString(selectedRemoteUser?.userAccount) === account) ||
                (!selectedRemoteUser && !isViewer && account === currentUserId) ||
                (isViewer && typeof mainRemoteUid === 'number' && remote?.uid === mainRemoteUid);

              if (isMain) return null;

              const showTileCameraOff =
                account === currentUserId
                  ? !isViewer && !isCameraEnabled
                  : Boolean(typeof remote?.uid === 'number' && remoteVideoMutedMap[remote.uid]);

              const showTileAudioMuted =
                account === currentUserId
                  ? !isViewer && !isMicEnabled
                  : Boolean(typeof remote?.uid === 'number' && remoteAudioMutedMap[remote.uid]);

              const canRemoveCohost =
                isHostUser &&
                tile?.role === 'cohost' &&
                account !== currentUserId &&
                Boolean(account);

              return (
                <TouchableOpacity
                  onPress={() => {
                    if (account === currentUserId) {
                      onSelectRemoteUser(null);
                      return;
                    }

                    if (remote) {
                      onSelectRemoteUser(remote);
                    }
                  }}
                  onLongPress={() => {
                    if (canRemoveCohost) {
                      onPromptRemoveGuest(participant);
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
                  {!showTileCameraOff && typeof joinedUid === 'number' ? (
                    <RtcSurfaceView
                      canvas={{ uid: joinedUid }}
                      style={{ width: 76, height: 118 }}
                    />
                  ) : (
                    <View style={{ width: 76, height: 118, backgroundColor: '#000' }} />
                  )}

                  {showTileCameraOff || showTileAudioMuted ? (
                    <View
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        borderRadius: 12,
                        paddingHorizontal: 5,
                        paddingVertical: 3,
                        backgroundColor: 'rgba(0,0,0,0.65)',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      {showTileCameraOff ? (
                        <Ionicons name="videocam-off" color="#fff" size={11} />
                      ) : null}
                      {showTileAudioMuted ? (
                        <Ionicons
                          name="mic-off"
                          color="#fff"
                          size={11}
                          style={{ marginLeft: showTileCameraOff ? 4 : 0 }}
                        />
                      ) : null}
                    </View>
                  ) : null}

                  {canRemoveCohost ? (
                    <TouchableOpacity
                      onPress={() => onPromptRemoveGuest(participant)}
                      style={{
                        position: 'absolute',
                        left: 5,
                        right: 5,
                        bottom: 6,
                        borderRadius: 4,
                        backgroundColor: 'rgba(239, 68, 68, 0.9)',
                        paddingVertical: 2,
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        numberOfLines={1}
                        style={{ color: '#fff', fontSize: 8, fontWeight: '700' }}
                      >
                        Remove cohost
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      ) : null}

      {!isViewer && isCameraEnabled && onFlipCamera ? (
        <TouchableOpacity
          onPress={onFlipCamera}
          activeOpacity={0.75}
          style={{
            position: 'absolute',
            bottom: 160,
            right: 14,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(0,0,0,0.45)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MaterialIcons name="flip-camera-ios" color="#fff" size={26} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
