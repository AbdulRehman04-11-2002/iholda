import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  PermissionStatus,
  RecorderState,
  UpdateFrequency,
  useAudioPermission,
  Waveform,
  type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useSelector } from 'react-redux';
import mime from 'mime';
import { toast } from 'sonner-native';
import Sound from 'react-native-sound';
import Icons from '../../../components/Icons';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { fetchChats, fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { useUploadAudioMutation } from '../../../services/media/media.mutation';
import { useSendVoiceNoteMutation } from '../../../services/chat/chat.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import type { RootState } from '../../../store/store';
import { selectUser } from '../../../store/userDataSlice';

type Props = {
  onClose: () => void;
};

const formatDuration = (totalSeconds: number) => {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

const normalizeAudioUri = (path: string) => {
  if (path.startsWith('file://')) return path;
  return Platform.OS === 'android' ? `file://${path}` : path;
};

const normalizeAllowedContentType = (format?: string, fallbackType?: string) => {
  const rawCandidates = [format, fallbackType].filter(Boolean) as string[];
  const candidates = rawCandidates
    .map(item => item.trim().toLowerCase().replace(/^\./, ''))
    .filter(Boolean);

  for (const candidate of candidates) {
    const subtype = candidate.startsWith('audio/') ? candidate.replace('audio/', '') : candidate;

    if (subtype === 'm4a' || subtype === 'x-m4a' || subtype === 'mp4') return 'audio/m4a';
    if (subtype === 'ogg' || subtype === 'opus') return 'audio/ogg';
    if (subtype === 'webm') return 'audio/webm';
    if (subtype === 'mp3' || subtype === 'x-mp3' || subtype === 'mpeg3') return 'audio/mp3';
    if (subtype === 'wav' || subtype === 'x-wav') return 'audio/wav';
    if (subtype === 'mpeg' || subtype === 'mpga') return 'audio/mpeg';
    if (
      candidate === 'audio/m4a' ||
      candidate === 'audio/ogg' ||
      candidate === 'audio/webm' ||
      candidate === 'audio/mp3' ||
      candidate === 'audio/wav' ||
      candidate === 'audio/mpeg'
    ) {
      return candidate;
    }
  }

  return 'audio/m4a';
};

const setIosAudioCategory = (category: 'Playback' | 'PlayAndRecord') => {
  if (Platform.OS !== 'ios') return;
  try {
    Sound.setCategory(category);
  } catch {
    // Do not block recording/playback if category update fails.
  }
};

export default function InlineVoiceRecorder({ onClose }: Props) {
  const IOS_MIN_RECORDING_MS = 700;
  const dispatch = useAppDispatch();
  const waveformRef = useRef<IWaveformRef>(null);
  const recorderStateRef = useRef<RecorderState>(RecorderState.stopped);
  const hasStartedRef = useRef(false);
  const recordingStartedAtRef = useRef<number | null>(null);
  const stopInFlightRef = useRef<Promise<string | null> | null>(null);
  const { checkHasAudioRecorderPermission, getAudioRecorderPermission } = useAudioPermission();
  const selectedUserId = useSelector((state: RootState) => state.ui.selectedUserData)?._id;
  const loggedInUserData = useSelector(selectUser);

  const uploadAudioMutation = useUploadAudioMutation();
  const sendVoiceNoteMutation = useSendVoiceNoteMutation();

  const [recorderState, setRecorderState] = useState<RecorderState>(RecorderState.stopped);
  const [recordedFilePath, setRecordedFilePath] = useState<string | null>(null);
  const [recordedDurationSeconds, setRecordedDurationSeconds] = useState(0);
  const [recordingStartedAt, setRecordingStartedAt] = useState<number | null>(null);
  const [recordingElapsedSeconds, setRecordingElapsedSeconds] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [isStartingRecording, setIsStartingRecording] = useState(false);
  const [isStoppingRecording, setIsStoppingRecording] = useState(false);

  const previewSoundRef = useRef<Sound | null>(null);

  const isRecording = recorderState === RecorderState.recording;

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const waitForWaveformRef = async () => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (waveformRef.current) return waveformRef.current;
      await sleep(50);
    }
    throw new Error('Recorder is not ready yet. Please try again.');
  };

  const stopAndReleasePreview = () => {
    setIsPreviewPlaying(false);
    if (!previewSoundRef.current) return;
    previewSoundRef.current.stop();
    previewSoundRef.current.release();
    previewSoundRef.current = null;
  };

  useEffect(() => {
    recorderStateRef.current = recorderState;
  }, [recorderState]);

  useEffect(() => {
    recordingStartedAtRef.current = recordingStartedAt;
  }, [recordingStartedAt]);

  useEffect(() => {
    return () => {
      stopAndReleasePreview();
    };
  }, []);

  useEffect(() => {
    if (!isRecording || recordingStartedAt === null) return;
    const timerId = setInterval(() => {
      setRecordingElapsedSeconds(Math.floor((Date.now() - recordingStartedAt) / 1000));
    }, 250);
    return () => clearInterval(timerId);
  }, [isRecording, recordingStartedAt]);

  const ensureAudioPermission = async () => {
    const hasPermission = await checkHasAudioRecorderPermission();
    if (hasPermission === PermissionStatus.granted) return true;
    const requestedPermission = await getAudioRecorderPermission();
    return requestedPermission === PermissionStatus.granted;
  };

  const startRecording = async () => {
    if (isStartingRecording) return;
    setIsStartingRecording(true);
    try {
      const hasPermission = await ensureAudioPermission();
      if (!hasPermission) {
        toast.error('Microphone permission is required to record voice notes.');
        onClose();
        return;
      }

      setRecordedFilePath(null);
      setRecordedDurationSeconds(0);
      setRecordingElapsedSeconds(0);
      stopAndReleasePreview();

      const waveform = await waitForWaveformRef();

      let didStart = false;
      let lastStartError: unknown = null;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          setIosAudioCategory('PlayAndRecord');
          didStart = await waveform.startRecord({
            updateFrequency: UpdateFrequency.high,
            fileNameFormat: 'yyyy-MM-dd-HH-mm-ss-SSS',
          });
          if (didStart) break;
        } catch (error) {
          lastStartError = error;
        }
        await sleep(180);
      }

      if (!didStart) {
        throw (lastStartError ?? new Error('Failed to start recording'));
      }

      const now = Date.now();
      setRecordingStartedAt(now);
      recordingStartedAtRef.current = now;
    } catch (error) {
      setRecordingStartedAt(null);
      recordingStartedAtRef.current = null;
      toast.error(getApiErrorMessage(error));
      onClose();
    } finally {
      setIsStartingRecording(false);
    }
  };

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    void startRecording();

    return () => {
      if (recorderStateRef.current !== RecorderState.stopped) {
        stopInFlightRef.current = stopInFlightRef.current ?? waveformRef.current?.stopRecord() ?? null;
      }
    };
  }, []);

  const stopRecordingSafely = async () => {
    if (recorderStateRef.current === RecorderState.stopped) return null;

    if (stopInFlightRef.current) {
      return stopInFlightRef.current;
    }

    const stopPromise = (async () => {
      // iOS can throw "failed to stop recording 3" if stopped too quickly.
      if (Platform.OS === 'ios') {
        const startedAt = recordingStartedAtRef.current;
        if (startedAt) {
          const elapsed = Date.now() - startedAt;
          if (elapsed < IOS_MIN_RECORDING_MS) {
            await sleep(IOS_MIN_RECORDING_MS - elapsed);
          }
        }
      }

      try {
        return (await waveformRef.current?.stopRecord()) ?? null;
      } catch (error) {
        const errorMessage = getApiErrorMessage(error).toLowerCase();
        const shouldRetryOnIos =
          Platform.OS === 'ios' &&
          (errorMessage.includes('failed to stop recording 3') ||
            errorMessage.includes('failed to stop recording') ||
            errorMessage.includes('no valid audio data'));

        if (shouldRetryOnIos) {
          await sleep(250);
          return (await waveformRef.current?.stopRecord()) ?? null;
        }

        throw error;
      }
    })();

    stopInFlightRef.current = stopPromise;

    try {
      return await stopPromise;
    } finally {
      stopInFlightRef.current = null;
    }
  };

  const handleStopRecording = async () => {
    if (isStoppingRecording) return;
    setIsStoppingRecording(true);
    try {
      const startedAt = recordingStartedAtRef.current;
      const path = await stopRecordingSafely();
      const elapsedMs = startedAt ? Math.max(0, Date.now() - startedAt) : 0;
      setRecordingStartedAt(null);
      recordingStartedAtRef.current = null;
      if (path) {
        setRecordedFilePath(path);
        if (elapsedMs > 0) {
          setRecordedDurationSeconds(Math.max(1, Math.ceil(elapsedMs / 1000)));
        }
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsStoppingRecording(false);
    }
  };

  const handleClose = async () => {
    if (recorderStateRef.current !== RecorderState.stopped) {
      await stopRecordingSafely().catch(() => undefined);
    }
    setRecordingStartedAt(null);
    recordingStartedAtRef.current = null;
    onClose();
  };

  const handleSendVoiceNote = async () => {
    if (!selectedUserId) {
      toast.error('Unable to find receiver for this voice note.');
      return;
    }

    if (!recordedFilePath) {
      toast.error('Stop recording before sending.');
      return;
    }

    setIsUploading(true);
    try {
      const normalizedPath = recordedFilePath.replace('file://', '');
      const fallbackFileName = `voice-note-${Date.now()}.m4a`;
      const fileName = normalizedPath.split('/').pop() || fallbackFileName;
      const fileType = (mime.getType(fileName) as string) || 'audio/m4a';

      const uploadedAudio = await uploadAudioMutation.mutateAsync({
        uri: normalizeAudioUri(recordedFilePath),
        type: fileType,
        name: fileName,
      });

      const uploadedDuration = Number(uploadedAudio.duration);
      const localDuration = await getLocalRecordingDurationSeconds(recordedFilePath);
      const resolvedDuration =
        (Number.isFinite(uploadedDuration) && uploadedDuration > 0 ? uploadedDuration : 0) ||
        localDuration ||
        recordedDurationSeconds ||
        recordingElapsedSeconds;

      if (!(resolvedDuration > 0)) {
        throw new Error('Unable to determine voice note duration. Please record again.');
      }

      await sendVoiceNoteMutation.mutateAsync({
        receiverId: selectedUserId,
        audioUrl: uploadedAudio.url,
        duration: Math.max(1, Math.ceil(resolvedDuration)),
        contentType: normalizeAllowedContentType(uploadedAudio.format, fileType),
        fileSize: Number(uploadedAudio.bytes) || 0,
      });

      dispatch(fetchChats(1));
      dispatch(resetPagination('messages'));
      dispatch(fetchMessages({ userId: selectedUserId, page: 1 }));

      toast.success('Success', {
        description: 'Your voice note has been sent.',
        duration: 2000,
      });
      stopAndReleasePreview();
      onClose();
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  const recordingDurationLabel = useMemo(
    () => formatDuration(recordingElapsedSeconds),
    [recordingElapsedSeconds]
  );

  const loadSoundFromPath = (path: string) =>
    new Promise<Sound>((resolve, reject) => {
      const sound = new Sound(path, '', error => {
        if (error) {
          sound.release();
          reject(error);
          return;
        }
        resolve(sound);
      });
    });

  const getLocalRecordingDurationSeconds = async (path: string) => {
    const normalizedPath = normalizeAudioUri(path);
    const localPath = path.replace('file://', '');
    const playbackCandidates =
      Platform.OS === 'ios' ? [normalizedPath, localPath] : [localPath, normalizedPath];

    for (const candidatePath of playbackCandidates) {
      try {
        const sound = await loadSoundFromPath(candidatePath);
        const durationSeconds = Number(sound.getDuration());
        sound.release();

        if (Number.isFinite(durationSeconds) && durationSeconds > 0) {
          return durationSeconds;
        }
      } catch {
        // Try the next candidate path.
      }
    }

    return 0;
  };

  const handlePreviewPress = async () => {
    if (!recordedFilePath || isRecording) return;

    if (isPreviewPlaying) {
      stopAndReleasePreview();
      return;
    }

    stopAndReleasePreview();

    setIosAudioCategory('Playback');

    const normalizedPath = normalizeAudioUri(recordedFilePath);
    const localPath = recordedFilePath.replace('file://', '');
    const playbackCandidates =
      Platform.OS === 'ios' ? [normalizedPath, localPath] : [localPath, normalizedPath];

    let loadedSound: Sound | null = null;
    for (const candidatePath of playbackCandidates) {
      try {
        // Some iOS builds expect file:// URIs while others expect raw local paths.
        loadedSound = await loadSoundFromPath(candidatePath);
        break;
      } catch {
        // Try the next candidate path.
      }
    }

    if (!loadedSound) {
      toast.error('Unable to play this recording.');
      stopAndReleasePreview();
      return;
    }

    previewSoundRef.current = loadedSound;
    setIsPreviewPlaying(true);
    loadedSound.setVolume(1);
    loadedSound.play(success => {
      if (!success) {
        toast.error('Playback failed.');
      }
      stopAndReleasePreview();
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.cancelButton} onPress={handleClose} disabled={isUploading}>
        <Icons.CrossIcon color="black" />
      </TouchableOpacity>

      <View style={styles.waveformArea}>
        <View style={styles.avatarSection}>
          <CustomProfileAvatar
            photo={loggedInUserData?.photo}
            userName={loggedInUserData?.userName}
            size={42}
            extraStyles={styles.avatar}
          />
          <View style={styles.micBadge}>
            <AntDesign name="sound" size={11} color="#FFFFFF" />
          </View>
        </View>

        <Text style={styles.durationText}>{recordingDurationLabel}</Text>

        <Waveform
          mode="live"
          ref={waveformRef}
          waveColor="#D0D0D0"
          candleWidth={3}
          candleSpace={2}
          containerStyle={styles.waveform}
          maxCandlesToRender={120}
          showsHorizontalScrollIndicator={false}
          onRecorderStateChange={state => {
            setRecorderState(state);
            if (state === RecorderState.stopped) {
              setRecordingStartedAt(null);
            }
          }}
        />
        {recordedFilePath && !isRecording && (
          <TouchableOpacity style={styles.previewButton} onPress={handlePreviewPress}>
            <Text style={styles.previewButtonText}>{isPreviewPlaying ? 'Pause preview' : 'Preview'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {isUploading ? (
        <View style={styles.actionButton}>
          <ActivityIndicator size="small" color="#FFFFFF" />
        </View>
      ) : (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={isRecording ? handleStopRecording : handleSendVoiceNote}
          disabled={isUploading || isStoppingRecording || isStartingRecording}
        >
          {isRecording ? (
            <View style={styles.stopIcon} />
          ) : (
            <AntDesign name="caretright" size={18} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: 'white',
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F3F3',
  },
  waveformArea: {
    flex: 1,
    marginHorizontal: 10,
    borderRadius: 28,
    backgroundColor: '#F4F4F3',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  avatarSection: {
    marginRight: 10,
    position: 'relative',
  },
  avatar: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  micBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111111',
    borderWidth: 2,
    borderColor: '#F4F4F3',
  },
  waveform: {
    flex: 1,
    height: 34,
  },
  durationText: {
    marginRight: 8,
    minWidth: 44,
    fontSize: 12,
    color: '#303030',
    fontWeight: '600',
  },
  previewButton: {
    marginLeft: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  previewButtonText: {
    color: '#111111',
    fontSize: 11,
    fontWeight: '700',
  },
  actionButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111111',
  },
  stopIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});
