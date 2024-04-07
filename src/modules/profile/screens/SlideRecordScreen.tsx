import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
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
import { createThumbnail } from 'react-native-create-thumbnail';
import FontAwesome6 from 'react-native-vector-icons/AntDesign';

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
  const cameraRef = useRef<Camera>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('front');
  const device = useCameraDevice(cameraType);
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

  const toggleCameraType = () => {
    setCameraType(currentType => (currentType === 'back' ? 'front' : 'back'));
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
    reqObj['thumbnail'] = filesData?.resData.data?.data?.thumbnail;
    console.log(filesData, 'fileData');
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

    try {
      const compressedVideo = await VideoCompressor.compress(
        recordedVideo,
        {
          compressionMethod: 'auto',
        },
        progress => {
          console.log('Compression Progress: ', progress);
        }
      );

      const thumbnailResult = await createThumbnail({
        url: compressedVideo,
        timeStamp: 1000,
      });

      const formData = [];

      formData.push({
        name: 'media',
        filename: 'video.mp4',
        type: mime.getType(compressedVideo) || 'video/mp4',
        data: RNFetchBlob.wrap(
          Platform.OS === 'ios' ? compressedVideo : compressedVideo.replace('file://', '')
        ),
      });
      formData.push({
        name: 'thumbnail',
        filename: 'thumbnail.jpg',
        type: mime.getType(thumbnailResult.path) || 'image/jpeg',
        data: RNFetchBlob.wrap(
          Platform.OS === 'ios' ? thumbnailResult.path : thumbnailResult.path.replace('file://', '')
        ),
      });

      const uploadUrl = `${Api.baseUrl}post/upload`;
      const headers = {
        ...Api._getAuthorization(Api.token),
        'Content-Type': 'multipart/form-data',
      };

      const response = await RNFetchBlob.fetch('POST', uploadUrl, headers, formData);
      const result = await response.json();
      createPost({
        status: result.statusCode,
        resData: result,
      });
    } catch (error) {
      console.error('Upload error', error);
      Alert.alert('Upload Error', error.message || 'Failed to upload video.');
      // Handle the error, maybe set some error state
    } finally {
      setIsLoading(false);
    }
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
          <View className={`flex-row justify-between items-center ${recordedVideo && 'absolute'}`}>
            <TouchableOpacity className={`mx-4 my-5 `} onPress={() => navigation.goBack()}>
              <Icons.CrossIcon color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginVertical: 16, marginHorizontal: 20 }}
              onPress={toggleCameraType}>
              <FontAwesome6 name="sync" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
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
