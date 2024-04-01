import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import Icons from '../../../components/Icons';
import { SendIcon } from '../../../../assets/referralGift';
import Video from 'react-native-video';
import mime from 'mime';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import { Video as VideoCompressor } from 'react-native-compressor';
import { useMutation } from 'react-query';
import RNFetchBlob from 'react-native-blob-util';
import { uploadFile } from '../../../services/Upload';
import { generateUniqueId } from '../../../utils/helpers';
import { updateProgress } from '../../../store/postProgress/progressSlice';
import { createThumbnail } from 'react-native-create-thumbnail';

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export const SlideRecordScreen = ({ navigation, route }: any) => {
  const selectedUserId = useSelector((state: any) => state.ui.selectedUserData)._id;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const MAX_RECORDING_TIME = 60;
  const isFocused = useIsFocused();
  const dispatch = useDispatch();
  const device = useCameraDevice('back');
  const cameraRef = useRef<Camera>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [remainingTime, setRemainingTime] = useState(MAX_RECORDING_TIME);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const renderPermissionMessage = () => {
    if (!cameraPermission.hasPermission && microphonePermission.hasPermission) {
      return 'Camera permission is not granted. Please enable it in your device settings to use this feature.';
    } else if (!cameraPermission.hasPermission && !microphonePermission.hasPermission) {
      return 'Camera and microphone permissions denied. Please enable them in your device settings to use this feature.';
    } else if (cameraPermission.hasPermission && !microphonePermission.hasPermission) {
      return 'Microphone permission is not granted. Please enable it in your device settings to use this feature.';
    }
    return 'Loading...';
  };

  const getPermissions = async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }
  };

  useEffect(() => {
    getPermissions();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRemainingTime(prevTime => {
          if (prevTime <= 1) {
            clearInterval(interval);
            stopRecording();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      setRemainingTime(MAX_RECORDING_TIME);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    if (cameraRef.current && !isRecording) {
      const options = {
        onRecordingFinished: video => {
          console.log(`Video saved at: ${video.path}`);
          setRecordedVideo(video.path);
        },
        onRecordingError: error => console.error(`Recording Error: ${error.message}`),
      };
      await cameraRef.current.startRecording(options);
      setIsRecording(true);
    }
  };

  const stopRecording = async () => {
    if (cameraRef.current && isRecording) {
      await cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  const { mutateAsync } = useMutation(Api.createPost);
  const createPost = (filesData: any) => {
    const reqObj: any = {
      visibility: 'Private',
      receiver: selectedUserId,
    };
    reqObj['media'] = filesData?.resData.data?.data?.media;

    mutateAsync(reqObj, {
      onSuccess: data => {
        console.log('🚀 ~ postData69 ~ data:', data?.data?.post);
        Toast.show({
          type: 'success',
          text1: 'Your post will be shared',
          visibilityTime: 5000,
        });
        navigation.goBack();
      },
      onError: (err: any) => {
        const errorMessageObject = JSON.parse(err?.message);
        const errorMessage = errorMessageObject?.message;
        Alert.alert('Error', errorMessage);
        navigation.goBack();
      },
    });
  };
  const uploadVideo = async () => {
    if (isLoading) return;
    setIsLoading(true);
    let videoObject;

    const id = generateUniqueId();
    const result = await VideoCompressor.compress(
      recordedVideo,
      { compressionMethod: 'auto' },
      cProgress => {
        console.log('Compression Progress: ', cProgress);
      }
    );

    let newVideoUri = result;
    videoObject = {
      name: newVideoUri?.split('/')?.pop(),
      type: mime.getType(newVideoUri),
      uri: newVideoUri,
    };
    const media: any = videoObject;

    // const thumbnail = await createThumbnail({
    //   url: newVideoUri,
    //   timeStamp: 1000,
    // }).then(response => response);

    // const thumbnailObject = {
    //   name: thumbnail.path.split('/').pop(),
    //   type: mime.getType(thumbnail.path),
    //   uri: thumbnail.path,
    // };

    const uploadData = [
      {
        name: 'media',
        filename: media?.name,
        type: media?.type,
        data: RNFetchBlob.wrap(media?.uri),
      },
      // {
      //   name: 'thumbnail',
      //   filename: thumbnailObject.name,
      //   type: thumbnailObject.type,
      //   data: RNFetchBlob.wrap(thumbnailObject.uri),
      // },
    ];
    // console.log(uploadData, 'uploadData');
    // return;
    uploadFile(
      uploadData,
      (d, rId) => {
        console.log('🚀 ~ makePost ~ d:', d, d?.data?.data);
        createPost({
          status: d?.statusCode,
          resData: d,
          id: rId,
        });
      },
      id,
      (postId, progress) => {
        dispatch(
          updateProgress({
            id: postId,
            progress: 100,
          })
        );
      }
    );
  };

  return (
    <View className="flex-1 bg-black">
      <View
        style={{ marginTop: 20, flex: 1 }}
        className="overflow-hidden rounded-[30px]  mt-4 border-white border">
        {isFocused &&
        device &&
        !recordedVideo &&
        cameraPermission.hasPermission &&
        microphonePermission.hasPermission ? (
          <Camera
            style={StyleSheet.absoluteFill}
            ref={cameraRef}
            device={device}
            video={true}
            audio={true}
            isActive={true}
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: 'white', textAlign: 'center' }}>{renderPermissionMessage()}</Text>
          </View>
        )}
        {recordedVideo && (
          <Video
            source={{ uri: recordedVideo }}
            style={StyleSheet.absoluteFill}
            resizeMode={'cover'}
            repeat={true}
            paused={false}
          />
        )}
        {cameraPermission.hasPermission && microphonePermission.hasPermission && (
          <TouchableOpacity
            className={`mx-4 my-5 ${recordedVideo && 'absolute'}`}
            onPress={() => navigation.goBack()}>
            <Icons.CrossIcon color="white" />
          </TouchableOpacity>
        )}
        {!recordedVideo && (
          <View className="self-center absolute bottom-10">
            <Text className="text-white text-xl">{formatTime(remainingTime)}</Text>
          </View>
        )}
      </View>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginVertical: 16,
          marginHorizontal: 16,
        }}>
        {!recordedVideo && (
          <TouchableOpacity
            disabled={!cameraPermission.hasPermission || !microphonePermission.hasPermission}
            className="w-20 h-20 bg-transparent border border-white rounded-full flex items-center justify-center"
            onPress={handleRecordPress}>
            <View className={`w-8 h-8 bg-red-500 ${!isRecording ? 'rounded-full' : 'w-6 h-6'}`} />
          </TouchableOpacity>
        )}
        {recordedVideo && !isLoading && (
          <TouchableOpacity
            className="bg-[#01e1f7] w-[70%] flex-row justify-center items-center py-2.5 rounded-3xl mb-2.5 mt-5"
            onPress={uploadVideo}>
            <Text className="text-xl font-bold mx-2">Send</Text>
            <SendIcon />
          </TouchableOpacity>
        )}
        {isLoading && (
          <View className="items-center justify-center h-20">
            <ActivityIndicator animating={true} size={32} color={'white'} />
          </View>
        )}
      </View>
    </View>
  );
};
