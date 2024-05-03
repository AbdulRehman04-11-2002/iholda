import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { useCameraDevice, Camera, PhotoFile, VideoFile } from 'react-native-vision-camera';
import * as RNFS from '@dr.pogodin/react-native-fs';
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

export const useSelfieActions = (defaultVideoDuration: number = 5 * 60, device: any) => {
  const timerRef = useRef(0);
  const [videoDuration] = useState(defaultVideoDuration);
  const dispatch = useAppDispatch();
  const recordedVideoDurationRef = useRef(5);
  const [loading, setloading] = useState(false);
  const cameraRef = useRef<Camera>(null);
  const [_, setRecordTimeCounter] = useState(5);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaType, setMediaType] = useState<'VIDEO' | 'PHOTO' | 'QUIZ'>('PHOTO');
  const { permissionsGranted, permissionLoading } = useHardwarePermission();
  const { bottom, top } = useSafeAreaInsets();
  const [elapsedTime, setElapsedTime] = useState(0);

  const takeShot = async (cb?: () => void) => {
    try {
      console.log('Photo');
      const photo = await cameraRef?.current?.takePhoto({});
      if (!photo) {
        setloading(false);
        return;
      }
      const base64 = await RNFS.readFile(photo.path, 'base64');
      console.log(photo, 'photo');
      if (cb) cb();
      dispatch(
        addMoment({
          type: 'PHOTO',
          localUri: photo.path,
          base64: `data:image/jpg;base64,${base64}`,
        })
      );
      setloading(false);
    } catch (error) {
      console.error('Error taking photo:', error);
      setloading(false);
    }
  };

  const startRecording = async (cb2?: (d: any) => void) => {
    setIsRecording(true); // Start recording

    try {
      cameraRef.current?.startRecording({
        videoCodec: 'h264',
        videoBitRate: 'normal',
        onRecordingFinished: video => {
          const isCb2 = cb2 && typeof cb2 === 'function';
          if (isCb2) {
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

  const onPressRecordButton = (cb?: () => void, cb2?: (d: any) => void) => {
    console.log(cb2);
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

  const stopRecording = async () => {
    setIsRecording(false);
    setRecordTimeCounter(5);
    cameraRef.current?.stopRecording();
  };

  useEffect(() => {
    let interval: any;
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
    let interval: NodeJS.Timeout;
    timerRef.current = 0;

    if (isRecording && videoDuration) {
      interval = setInterval(() => {
        timerRef.current += 1;
        recordedVideoDurationRef.current += 1;
        if (timerRef.current >= videoDuration) {
          console.log("🚀 ~ interval=setInterval ~ timerRef.current:", timerRef.current)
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
    // RNFS?.deleteAsync(value.localUri);
  };

  const onSelectedMoment = (value?: MomentType | undefined) => dispatch(setSelectedMoment(value));

  const onChangeCaption = (value: string) => dispatch(setCaption(value));

  useEffect(
    () => () => {
      onSelectedMoment();
    },
    []
  );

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
    setloading,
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
    recordTimeCounter: videoDuration - timerRef.current,
  };
};
