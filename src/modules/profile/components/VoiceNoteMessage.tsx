import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {
  FinishMode,
  PlayerState,
  Waveform,
  type IWaveformRef,
  type PlaybackSpeedType,
} from '@simform_solutions/react-native-audio-waveform';
import RNFetchBlob from 'react-native-blob-util';
import { toast } from 'sonner-native';

type Props = {
  id: string;
  audioUrl: string;
  durationSeconds?: number;
  isReceiver: boolean;
  formattedDate: string;
  isActive: boolean;
  onRequestPlay: (id: string) => void;
  onPlaybackStopped: (id: string) => void;
};

const PLAYBACK_SPEEDS: PlaybackSpeedType[] = [1.0, 1.5, 2.0];
const VOICE_NOTE_CACHE_DIR = `${RNFetchBlob.fs.dirs.CacheDir}/voice-notes`;

const formatDuration = (secondsInput: number) => {
  const safeSeconds = Math.max(0, Math.floor(secondsInput));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const formatSpeed = (speed: PlaybackSpeedType) => (speed === 1.0 ? '1x' : `${speed}x`);

const getFileExtension = (url: string) => {
  const cleanUrl = url.split('#')[0]?.split('?')[0] ?? '';
  const extension = cleanUrl.split('.').pop()?.trim().toLowerCase();
  if (!extension) return 'm4a';
  if (['m4a', 'mp3', 'wav', 'ogg', 'webm', 'mpeg'].includes(extension)) return extension;
  return 'm4a';
};

const sanitizeFilePart = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, '_');

export default function VoiceNoteMessage({
  id,
  audioUrl,
  durationSeconds = 0,
  isReceiver,
  formattedDate,
  isActive,
  onRequestPlay,
  onPlaybackStopped,
}: Props) {
  const waveformRef = useRef<IWaveformRef>(null);
  const hasShownWaveformErrorRef = useRef(false);
  const hasShownPrepareErrorRef = useRef(false);

  const [playerState, setPlayerState] = useState<PlayerState>(PlayerState.stopped);
  const [playbackSpeedIndex, setPlaybackSpeedIndex] = useState(0);
  const [currentProgressMs, setCurrentProgressMs] = useState(0);
  const [totalDurationMs, setTotalDurationMs] = useState(0);
  const [resolvedAudioPath, setResolvedAudioPath] = useState(audioUrl);
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);

  const playbackSpeed = PLAYBACK_SPEEDS[playbackSpeedIndex];
  const isPlaying = playerState === PlayerState.playing;

  useEffect(() => {
    let cancelled = false;
    const sourcePath = audioUrl?.trim();
    hasShownPrepareErrorRef.current = false;

    if (!sourcePath) {
      setResolvedAudioPath('');
      setIsPreparingAudio(false);
      return () => {
        cancelled = true;
      };
    }

    if (
      sourcePath.startsWith('file://') ||
      sourcePath.startsWith('/') ||
      sourcePath.startsWith('content://')
    ) {
      setResolvedAudioPath(sourcePath);
      setIsPreparingAudio(false);
      return () => {
        cancelled = true;
      };
    }

    if (!/^https?:\/\//i.test(sourcePath)) {
      setResolvedAudioPath(sourcePath);
      setIsPreparingAudio(false);
      return () => {
        cancelled = true;
      };
    }

    const resolveRemoteAudio = async () => {
      setIsPreparingAudio(true);
      try {
        await RNFetchBlob.fs.mkdir(VOICE_NOTE_CACHE_DIR).catch(() => undefined);
        const extension = getFileExtension(sourcePath);
        const fileName = `${sanitizeFilePart(id)}.${extension}`;
        const cachePath = `${VOICE_NOTE_CACHE_DIR}/${fileName}`;
        const alreadyExists = await RNFetchBlob.fs.exists(cachePath);
        if (!alreadyExists) {
          const response = await RNFetchBlob.config({ path: cachePath, fileCache: true }).fetch(
            'GET',
            sourcePath
          );
          const statusCode = response.info().status;
          if (statusCode < 200 || statusCode >= 300) {
            throw new Error(`Audio download failed with status ${statusCode}`);
          }
        }
        if (!cancelled) setResolvedAudioPath(cachePath);
      } catch {
        if (!cancelled) {
          setResolvedAudioPath(sourcePath);
          if (!hasShownPrepareErrorRef.current) {
            hasShownPrepareErrorRef.current = true;
            toast.error('Unable to prepare this voice note for playback.');
          }
        }
      } finally {
        if (!cancelled) setIsPreparingAudio(false);
      }
    };

    void resolveRemoteAudio();

    return () => {
      cancelled = true;
    };
  }, [audioUrl, id]);

  useEffect(() => {
    if (!isActive && (playerState === PlayerState.playing || playerState === PlayerState.paused)) {
      waveformRef.current?.stopPlayer().catch(() => undefined);
    }
  }, [isActive, playerState]);

  useEffect(() => {
    setPlayerState(PlayerState.stopped);
    setCurrentProgressMs(0);
    setTotalDurationMs(0);
  }, [resolvedAudioPath]);

  useEffect(() => {
    return () => {
      waveformRef.current?.stopPlayer().catch(() => undefined);
    };
  }, []);

  const durationInSeconds = useMemo(() => {
    if (totalDurationMs > 0) return totalDurationMs / 1000;
    return durationSeconds;
  }, [durationSeconds, totalDurationMs]);

  const currentInSeconds = useMemo(() => currentProgressMs / 1000, [currentProgressMs]);
  const speedLabel = formatSpeed(playbackSpeed);

  const handlePlayPause = async () => {
    try {
      if (isPreparingAudio) return;
      if (!resolvedAudioPath) {
        toast.error('Voice note is not available for playback.');
        return;
      }

      if (isPlaying) {
        await waveformRef.current?.pausePlayer();
        return;
      }

      onRequestPlay(id);
      if (playerState === PlayerState.paused) {
        await waveformRef.current?.resumePlayer({ finishMode: FinishMode.stop });
      } else {
        await waveformRef.current?.startPlayer({ finishMode: FinishMode.stop });
      }
    } catch {
      toast.error('Unable to play this voice note.');
    }
  };

  const handleSpeedToggle = () => {
    setPlaybackSpeedIndex(prev => (prev + 1) % PLAYBACK_SPEEDS.length);
  };

  return (
    <View style={[styles.outer, isReceiver ? styles.outerReceiver : styles.outerSender]}>
      <View style={[styles.bubble, isReceiver ? styles.receiverBubble : styles.senderBubble]}>
        <TouchableOpacity
          style={[styles.playButton, isPreparingAudio && styles.playButtonDisabled]}
          onPress={handlePlayPause}
          disabled={isPreparingAudio}
        >
          {isPreparingAudio ? (
            <ActivityIndicator size="small" color="#111" />
          ) : (
            <AntDesign name={isPlaying ? 'pausecircleo' : 'playcircleo'} size={24} color="#111" />
          )}
        </TouchableOpacity>

        <View style={styles.waveContainer}>
          <Waveform
            mode="static"
            ref={waveformRef}
            path={resolvedAudioPath}
            playbackSpeed={playbackSpeed}
            candleWidth={2}
            candleSpace={2}
            waveColor={isReceiver ? '#5f5f5f' : '#107991'}
            scrubColor={isReceiver ? '#000' : '#0f6173'}
            containerStyle={styles.waveform}
            onPlayerStateChange={state => {
              setPlayerState(state);
              if (state === PlayerState.stopped) {
                onPlaybackStopped(id);
              }
            }}
            onCurrentProgressChange={(currentProgress, songDuration) => {
              setCurrentProgressMs(currentProgress);
              setTotalDurationMs(songDuration);
            }}
            onError={() => {
              if (hasShownWaveformErrorRef.current) return;
              hasShownWaveformErrorRef.current = true;
              toast.error('Unable to load waveform for this voice note.');
            }}
          />
          <Text style={styles.durationText}>
            {formatDuration(currentInSeconds)} / {formatDuration(durationInSeconds)}
          </Text>
        </View>

        <TouchableOpacity style={styles.speedButton} onPress={handleSpeedToggle}>
          <Text style={styles.speedButtonText}>{speedLabel}</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.timeText, isReceiver ? styles.timeLeft : styles.timeRight]}>{formattedDate}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    width: '100%',
  },
  outerReceiver: {
    alignItems: 'flex-start',
  },
  outerSender: {
    alignItems: 'flex-end',
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 8,
    minHeight: 64,
    width: '86%',
    maxWidth: 360,
  },
  receiverBubble: {
    backgroundColor: '#e2e3e2',
  },
  senderBubble: {
    backgroundColor: '#d7f6ff',
  },
  playButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffffb3',
  },
  playButtonDisabled: {
    opacity: 0.7,
  },
  waveContainer: {
    flex: 1,
    marginHorizontal: 8,
  },
  waveform: {
    height: 30,
  },
  durationText: {
    marginTop: 2,
    fontSize: 11,
    color: '#333',
    fontWeight: '600',
  },
  speedButton: {
    minWidth: 40,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffffbf',
    borderWidth: 1,
    borderColor: '#00000014',
    paddingHorizontal: 8,
  },
  speedButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
  },
  timeText: {
    color: '#858585',
    marginTop: 4,
  },
  timeLeft: {
    alignSelf: 'flex-start',
  },
  timeRight: {
    alignSelf: 'flex-end',
  },
});
