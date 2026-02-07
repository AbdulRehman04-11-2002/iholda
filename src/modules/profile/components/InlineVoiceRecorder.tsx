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
import { useSelector } from 'react-redux';
import mime from 'mime';
import { toast } from 'sonner-native';
import Sound from 'react-native-sound';
import Icons from '../../../components/Icons';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { fetchChats, fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { useUploadAudioMutation } from '../../../services/media/media.mutation';
import { useSendVoiceNoteMutation } from '../../../services/chat/chat.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import type { RootState } from '../../../store/store';

Sound.setCategory('Playback');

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

export default function InlineVoiceRecorder({ onClose }: Props) {
  const dispatch = useAppDispatch();
  const waveformRef = useRef<IWaveformRef>(null);
  const recorderStateRef = useRef<RecorderState>(RecorderState.stopped);
  const hasStartedRef = useRef(false);
  const { checkHasAudioRecorderPermission, getAudioRecorderPermission } = useAudioPermission();
  const selectedUserId = useSelector((state: RootState) => state.ui.selectedUserData)?._id;

  const uploadAudioMutation = useUploadAudioMutation();
  const sendVoiceNoteMutation = useSendVoiceNoteMutation();

  const [recorderState, setRecorderState] = useState<RecorderState>(RecorderState.stopped);
  const [recordedFilePath, setRecordedFilePath] = useState<string | null>(null);
  const [recordingStartedAt, setRecordingStartedAt] = useState<number | null>(null);
  const [recordingElapsedSeconds, setRecordingElapsedSeconds] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const previewSoundRef = useRef<Sound | null>(null);

  const isRecording = recorderState === RecorderState.recording;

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
    try {
      const hasPermission = await ensureAudioPermission();
      if (!hasPermission) {
        toast.error('Microphone permission is required to record voice notes.');
        onClose();
        return;
      }

      setRecordedFilePath(null);
      setRecordingElapsedSeconds(0);
      setRecordingStartedAt(Date.now());
      stopAndReleasePreview();

      await waveformRef.current?.startRecord({
        updateFrequency: UpdateFrequency.high,
        fileNameFormat: 'yyyy-MM-dd-HH-mm-ss-SSS',
      });
    } catch (error) {
      setRecordingStartedAt(null);
      toast.error(getApiErrorMessage(error));
      onClose();
    }
  };

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    void startRecording();

    return () => {
      if (recorderStateRef.current !== RecorderState.stopped) {
        waveformRef.current?.stopRecord().catch(() => undefined);
      }
    };
  }, []);

  const handleStopRecording = async () => {
    try {
      const path = await waveformRef.current?.stopRecord();
      setRecordingStartedAt(null);
      if (path) {
        setRecordedFilePath(path);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleClose = async () => {
    if (recorderStateRef.current !== RecorderState.stopped) {
      await waveformRef.current?.stopRecord().catch(() => undefined);
    }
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

      await sendVoiceNoteMutation.mutateAsync({
        receiverId: selectedUserId,
        audioUrl: uploadedAudio.url,
        duration: Number(uploadedAudio.duration) || 0,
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

  const handlePreviewPress = () => {
    if (!recordedFilePath || isRecording) return;

    if (isPreviewPlaying) {
      stopAndReleasePreview();
      return;
    }

    stopAndReleasePreview();

    const localPath = recordedFilePath.replace('file://', '');
    const sound = new Sound(localPath, '', error => {
      if (error) {
        toast.error('Unable to play this recording.');
        stopAndReleasePreview();
        return;
      }
      previewSoundRef.current = sound;
      setIsPreviewPlaying(true);
      sound.setVolume(1);
      sound.play(success => {
        if (!success) {
          toast.error('Playback failed.');
        }
        stopAndReleasePreview();
      });
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.cancelButton} onPress={handleClose} disabled={isUploading}>
        <Icons.CrossIcon color="black" />
      </TouchableOpacity>

      <View style={styles.waveformArea}>
        <Waveform
          mode="live"
          ref={waveformRef}
          waveColor="#01e1f7"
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
        <Text style={styles.durationText}>
          {recordedFilePath ? `Ready • ${recordingDurationLabel}` : recordingDurationLabel}
        </Text>
        {recordedFilePath && !isRecording && (
          <TouchableOpacity style={styles.previewButton} onPress={handlePreviewPress}>
            <Text style={styles.previewButtonText}>{isPreviewPlaying ? 'Stop' : 'Play'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {isUploading ? (
        <View style={styles.actionButton}>
          <ActivityIndicator size="small" color="#01e1f7" />
        </View>
      ) : (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={isRecording ? handleStopRecording : handleSendVoiceNote}
        >
          {isRecording ? (
            <View style={styles.stopIcon} />
          ) : (
            <Icons.CircleMicrophoneIcon color="#01e1f7" width={28} height={28} />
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
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  cancelButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f2f2f2',
  },
  waveformArea: {
    flex: 1,
    marginHorizontal: 10,
    borderRadius: 20,
    backgroundColor: '#f3fbfd',
    borderWidth: 1,
    borderColor: '#daf6fb',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  waveform: {
    height: 32,
  },
  durationText: {
    marginTop: 2,
    fontSize: 12,
    color: '#2b2b2b',
    textAlign: 'center',
    fontWeight: '600',
  },
  previewButton: {
    alignSelf: 'center',
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#b9ecf7',
    backgroundColor: '#ffffff',
  },
  previewButtonText: {
    color: '#008ca3',
    fontSize: 12,
    fontWeight: '700',
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eefcff',
    borderWidth: 1,
    borderColor: '#cef2fa',
  },
  stopIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#01e1f7',
  },
});
