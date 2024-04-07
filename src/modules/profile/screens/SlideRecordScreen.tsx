import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
  BackHandler,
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
<<<<<<< HEAD
import { addPost, completeProgress, updateProgress } from '../../../store/chat/chatProgressSlice';
import { generateUniqueId } from '../../../utils/helpers';
import { uploadFile } from '../../../services/Upload';
=======
>>>>>>> f0fc6f0 (fix: All bugs resolved)

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export const SlideRecordScreen = ({ navigation }: any) => {
  const selectedUserId = useSelector((state: any) => state.ui.selectedUserData)._id;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const MAX_RECORDING_TIME = 60;
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const cameraRef = useRef<Camera>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('front');
  const device = useCameraDevice(cameraType);
  const [remainingTime, setRemainingTime] = useState(MAX_RECORDING_TIME);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const ongoingUpload = useSelector((state: any) =>
    state.chatProgress.some(progress => !progress.isCompleted)
  );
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

  useEffect(() => {
    const backAction = () => {
      navigation.goBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [navigation]);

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
    console.log(filesData.id, ';o;o;o;o');
    if (filesData?.status === 400) {
      Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }
    if (filesData?.status !== 200) {
      Alert.alert('Error', 'Something went wrong.');
      dispatch(completeProgress({ id: filesData?.id }));
      throw new Error('Post create error:' + filesData?.resData?.message);
      return;
    }
    const reqObj: any = {
      visibility: 'Private',
      receiver: selectedUserId,
    };
    reqObj['media'] = filesData?.resData.data?.data?.media;
    reqObj['thumbnail'] = filesData?.resData.data?.data?.thumbnail;

    console.log('🚀 ~ postData ~ reqObj:', reqObj);

    mutateAsync(reqObj, {
      onSuccess: data => {
        console.log('🚀 ~ postData70 ~ data:', data?.data?.post);
        dispatch(completeProgress({ id: filesData?.id }));
      },
      onError: (err: any) => {
        const errorMessageObject = JSON.parse(err?.message);
        const errorMessage = errorMessageObject?.message;
        Alert.alert('Error', errorMessage);
        console.log(err, 'lklklk');
      },
    });
  };
  const uploadVideo = async () => {
    if (isLoading) return;
    if (ongoingUpload) {
      Toast.show({
        type: 'error',
        text1: 'An upload is already in progress.',
        text2: 'Please wait until it completes before trying again.',
        visibilityTime: 2000,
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
    let videoObject, thumbnailObject;

    const id = generateUniqueId();

    dispatch(
      addPost({
        thumbnail: recordedVideo,
        id: id,
        isCompleted: false,
        progress: 0,
        userId: selectedUserId,
      })
    );

    navigation.goBack();
    const result = await VideoCompressor.compress(
      recordedVideo,
      { compressionMethod: 'auto' },
      cProgress => {
        const progress = (cProgress * 100).toString();
        let progressPercentage = parseInt(progress);
        progressPercentage = progressPercentage - progressPercentage / 2;
        dispatch(updateProgress({ id, progress: progressPercentage }));
      }
    );

    let newVideoUri = result;
    videoObject = {
      name: newVideoUri?.split('/')?.pop(),
      type: mime.getType(newVideoUri),
      uri: newVideoUri,
    };

    const thumbnailResult = await createThumbnail({
      url: result,
      timeStamp: 1000,
    });

    thumbnailObject = {
      name: thumbnailResult.path?.split('/')?.pop(),
      type: mime.getType(thumbnailResult.path) || 'image/jpeg',
      uri: thumbnailResult.path,
    };
    const media: any = videoObject;
    const uploadData = [
      {
        name: 'media',
        filename: media?.name,
        type: media?.type,
        data: RNFetchBlob.wrap(media?.uri),
      },
    ];
    if (thumbnailObject?.uri) {
      uploadData.push({
        name: 'thumbnail',
        filename: thumbnailObject.name,
        type: thumbnailObject.type,
        data: RNFetchBlob.wrap(thumbnailObject.uri),
      });
    }

    uploadFile(
      uploadData,
      (d, rId) => {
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
            progress: progress <= 50 ? 50 : progress,
          })
        );
      }
    );
  };

  return (
    <View className="flex-1 bg-black">
      <View
        style={{ marginTop: 20, flex: 1 }}
        className="overflow-hidden rounded-[30px] mt-4 border-white border relative">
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
          <View className={`flex-row justify-between items-center left-0 right-0 absolute`}>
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
