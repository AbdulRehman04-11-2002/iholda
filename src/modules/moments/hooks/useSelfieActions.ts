import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { useCameraDevice, Camera, PhotoFile, VideoFile } from 'react-native-vision-camera';
// Replace RNFS with FileSystem from react-native-file-access
import { FileSystem } from 'react-native-file-access';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import {
  addMoment,
  deleteMoment,
  setCaption,
  setSelectedMoment,
} from '../../../store/moments/momentsSlice';
import { MomentType } from '../../../types/MomentsTypes';
import { sH, wH } from '../../../utils/helpers';
import { useHardwarePermission } from './useHardwarePermission';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const useSelfieActions = (defaultVideoDuration = 5 * 60, device) => {
  const timerRef = useRef(0);
  const [videoDuration] = useState(defaultVideoDuration);
  const dispatch = useAppDispatch();
  const recordedVideoDurationRef = useRef(5);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<Camera>(null);
  const [_, setRecordTimeCounter] = useState(5);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaType, setMediaType] = useState<'VIDEO' | 'PHOTO' | 'QUIZ'>('PHOTO');
  const { permissionsGranted, permissionLoading } = useHardwarePermission();
  const { bottom, top } = useSafeAreaInsets();
  const [elapsedTime, setElapsedTime] = useState(0);

  const takeShot = async cb => {
    try {
      console.log('Photo');
      const photo = await cameraRef?.current?.takePhoto({});
      if (!photo) {
        setLoading(false);
        return;
      }
      // Use FileSystem.readFile from react-native-file-access instead of RNFS.readFile
      const base64 = await FileSystem.readFile(photo.path, 'base64');
      console.log(photo, 'photo');
      if (cb) cb();
      dispatch(
        addMoment({
          type: 'PHOTO',
          localUri: photo.path,
          base64: `data:image/jpg;base64,${base64}`,
        })
      );
      setLoading(false);
    } catch (error) {
      console.error('Error taking photo:', error);
      setLoading(false);
    }
  };

  const startRecording = async cb2 => {
    setIsRecording(true); // Start recording

    try {
      await cameraRef.current?.startRecording({
        videoCodec: 'h264',
        videoBitRate: 'normal',
        onRecordingFinished: video => {
          if (cb2 && typeof cb2 === 'function') {
            console.log('Recording finished');
            cb2({
              base64: '',
              type: 'VIDEO',
              localUri: video.path || '',
              size: 10, // for test
            });
          }
          console.log(video, 'Video recording finished');
          dispatch(
            addMoment({
              base64: '',
              type: 'VIDEO',
              localUri: video.path || '',
              size: 10,
            })
          );
          setIsRecording(false);
        },
        onRecordingError: error => {
          console.error('Recording Error:', error);
          setIsRecording(false); // Error occurred during recording
        },
      });
    } catch (error) {
      console.error('startRecording failed:', error);
      setIsRecording(false); // Handle startRecording failure
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;
    setIsRecording(false);
    setRecordTimeCounter(5);
    try {
      await cameraRef.current?.stopRecording();
    } catch (error) {
      console.error('Error stopping recording:', error);
    }
  };

  const onPressRecordButton = (cb, cb2) => {
    if (!device) {
      Alert.alert('Device not ready', 'The camera is not ready yet.');
      return;
    }
    if (mediaType === 'PHOTO') {
      return takeShot(cb);
    }
    if (!isRecording) {
      return startRecording(cb2);
    }
    stopRecording();
    if (cb) cb();
  };

  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setElapsedTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      clearInterval(interval);
      reset();
    }

    return () => clearInterval(interval);
  }, [isRecording]);

  const reset = () => {
    setElapsedTime(0);
  };

  useEffect(() => {
    let interval;
    timerRef.current = 0;

    if (isRecording && videoDuration) {
      interval = setInterval(() => {
        timerRef.current += 1;
        recordedVideoDurationRef.current += 1;
        if (timerRef.current >= videoDuration) {
          console.log('🚀 ~ interval=setInterval ~ timerRef.current:', timerRef.current);
          stopRecording();
          clearInterval(interval);
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRecording, videoDuration]);

  const showCamera =
    !permissionLoading && permissionsGranted.camera && permissionsGranted.microphone;

  const onDeleteMoment = (value: MomentType) => {
    dispatch(deleteMoment(value.id));
  };

  const onSelectedMoment = (value?: MomentType | undefined) => dispatch(setSelectedMoment(value));

  const onChangeCaption = (value: string) => dispatch(setCaption(value));

  useEffect(() => {
    onSelectedMoment();
  }, []);

  const height = Platform.select({ android: wH, ios: sH }) || 0;
  const cameraHeight = (height - top - bottom) * 0.9;
  const cameraBottomComponentHeight = (height - top - bottom) * 0.08;

  return {
    takeShot,
    mediaType,
    cameraRef,
    stopRecording,
    showCamera,
    isRecording,
    startRecording,
    setMediaType,
    videoDuration,
    onDeleteMoment,
    setIsRecording,
    onChangeCaption,
    onSelectedMoment,
    loading,
    setLoading,
    permissionLoading,
    permissionsGranted,
    onPressRecordButton,
    elapsedTime,
    sizes: {
      top,
      bottom,
      height,
      cameraHeight,
      cameraBottomComponentHeight,
    },
  };
};
