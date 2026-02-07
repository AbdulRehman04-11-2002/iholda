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

const toWaveformPrimaryPath = (path: string) => {
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    /^https?:\/\//i.test(trimmed)
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) return `file://${trimmed}`;
  return trimmed;
};

const buildWaveformPathCandidates = (path: string) => {
  const primary = toWaveformPrimaryPath(path);
  const candidates = [primary];

  if (primary.startsWith('file://')) {
    candidates.push(primary.replace('file://', ''));
  } else if (primary.startsWith('/')) {
    candidates.push(`file://${primary}`);
  }

  return Array.from(new Set(candidates.filter(Boolean)));
};

const getErrorMessage = (error: unknown) => {
  if (!error) return 'Unable to play this voice note.';
  if (typeof error === 'string') return error;
  if (error instanceof Error && error.message) return error.message;
  return 'Unable to play this voice note.';
};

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
  const lastNativeProgressAtRef = useRef(0);

  const [playerState, setPlayerState] = useState<PlayerState>(PlayerState.stopped);
  const [playbackSpeedIndex, setPlaybackSpeedIndex] = useState(0);
  const [currentProgressMs, setCurrentProgressMs] = useState(0);
  const [totalDurationMs, setTotalDurationMs] = useState(0);
  const [resolvedAudioPath, setResolvedAudioPath] = useState('');
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);
  const [pathCandidateIndex, setPathCandidateIndex] = useState(0);
  const playbackSpeed = PLAYBACK_SPEEDS[playbackSpeedIndex];
  const isPlaying = playerState === PlayerState.playing;
  const waveformPathCandidates = useMemo(
    () => buildWaveformPathCandidates(resolvedAudioPath),
    [resolvedAudioPath]
  );
  const activeWaveformPath = waveformPathCandidates[pathCandidateIndex] ?? '';

  useEffect(() => {
    let cancelled = false;
    const sourcePath = audioUrl?.trim();
    hasShownPrepareErrorRef.current = false;
    hasShownWaveformErrorRef.current = false;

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
      setResolvedAudioPath(toWaveformPrimaryPath(sourcePath));
      setIsPreparingAudio(false);
      return () => {
        cancelled = true;
      };
    }

    if (!/^https?:\/\//i.test(sourcePath)) {
      setResolvedAudioPath(toWaveformPrimaryPath(sourcePath));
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
        if (!cancelled) {
          setResolvedAudioPath(toWaveformPrimaryPath(`file://${cachePath}`));
        }
      } catch {
        if (!cancelled) {
          setResolvedAudioPath('');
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
    lastNativeProgressAtRef.current = 0;
    hasShownWaveformErrorRef.current = false;
    setPathCandidateIndex(0);
  }, [resolvedAudioPath]);

  useEffect(() => {
    if (!activeWaveformPath) return;
    setPlayerState(PlayerState.stopped);
    setCurrentProgressMs(0);
    setTotalDurationMs(0);
  }, [activeWaveformPath]);

  useEffect(() => {
    return () => {
      waveformRef.current?.stopPlayer().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const durationMs = Math.max(totalDurationMs, Math.round(durationSeconds * 1000));
    const timer = setInterval(() => {
      const elapsedSinceNative = Date.now() - lastNativeProgressAtRef.current;
      if (elapsedSinceNative < 700) return;

      setCurrentProgressMs(prev => {
        const next = prev + 250;
        if (durationMs > 0) return Math.min(next, durationMs);
        return next;
      });
    }, 250);

    return () => clearInterval(timer);
  }, [isPlaying, durationSeconds, totalDurationMs]);

  const durationInSeconds = useMemo(() => {
    if (totalDurationMs > 0) return totalDurationMs / 1000;
    return durationSeconds;
  }, [durationSeconds, totalDurationMs]);

  const currentInSeconds = useMemo(() => currentProgressMs / 1000, [currentProgressMs]);
  const progressRatio = useMemo(() => {
    if (!durationInSeconds || durationInSeconds <= 0) return 0;
    return Math.min(Math.max(currentInSeconds / durationInSeconds, 0), 1);
  }, [currentInSeconds, durationInSeconds]);
  const progressPercent = useMemo<`${number}%`>(
    () => `${Math.round(progressRatio * 100)}%` as `${number}%`,
    [progressRatio]
  );
  const speedLabel = formatSpeed(playbackSpeed);

  const handlePlayPause = async () => {
    try {
      if (isPreparingAudio) return;
      if (!activeWaveformPath) {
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
    } catch (error) {
      console.log('Voice note play failed:', {
        error,
        activeWaveformPath,
        pathCandidateIndex,
        waveformPathCandidates,
      });

      if (pathCandidateIndex + 1 < waveformPathCandidates.length) {
        setPathCandidateIndex(prev => prev + 1);
        return;
      }

      toast.error(getErrorMessage(error));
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
          {activeWaveformPath ? (
            <Waveform
              key={activeWaveformPath || id}
              mode="static"
              ref={waveformRef}
              path={activeWaveformPath}
              playbackSpeed={playbackSpeed}
              candleWidth={2}
              candleSpace={2}
              waveColor={'#107991'}
              scrubColor={'#03181d'}
              containerStyle={styles.waveform}
              onPlayerStateChange={state => {
                setPlayerState(state);
                if (state === PlayerState.stopped) {
                  onPlaybackStopped(id);
                }
              }}
              onCurrentProgressChange={(currentProgress, songDuration) => {
                lastNativeProgressAtRef.current = Date.now();
                setCurrentProgressMs(currentProgress);
                setTotalDurationMs(songDuration);
              }}
              onError={error => {
                console.log('Waveform error:', error);
                if (pathCandidateIndex + 1 < waveformPathCandidates.length) {
                  setPathCandidateIndex(prev => prev + 1);
                  return;
                }
                if (hasShownWaveformErrorRef.current) return;
                hasShownWaveformErrorRef.current = true;
                toast.error('Unable to load waveform for this voice note.');
              }}
            />
          ) : (
            <View style={styles.waveformPlaceholder} />
          )}
          <Text style={styles.durationText}>
            {formatDuration(currentInSeconds)} / {formatDuration(durationInSeconds)}
          </Text>
        </View>

        <TouchableOpacity style={styles.speedButton} onPress={handleSpeedToggle}>
          <Text style={styles.speedButtonText}>{speedLabel}</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.timeText, isReceiver ? styles.timeLeft : styles.timeRight]}>
        {formattedDate}
      </Text>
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
    height: 35,
  },
  waveformPlaceholder: {
    height: 35,
  },
  durationText: {
    marginTop: 2,
    fontSize: 11,
    color: '#333',
    fontWeight: '600',
  },
  progressTrack: {
    marginTop: 4,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#0000001a',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#107991',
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
