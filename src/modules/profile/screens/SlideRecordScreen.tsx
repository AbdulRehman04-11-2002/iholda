import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';
import Icons from '../../../components/Icons';
import { SendIcon } from '../../../../assets/referralGift';
import Video, { ResizeMode } from 'react-native-video';
import mime from 'mime';
import { toast } from 'sonner-native';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { Video as VideoCompressor } from 'react-native-compressor';
import RNFetchBlob from 'react-native-blob-util';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { createThumbnail } from 'react-native-create-thumbnail';
import FontAwesome6 from 'react-native-vector-icons/AntDesign';
import { addPost, completeProgress, updateProgress } from '../../../store/chat/chatProgressSlice';
import { fetchChats, fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { generateUniqueId } from '../../../utils/helpers';
import { uploadFile } from '../../../services/client/Upload';
import { tokensSelector } from '../../../store/auth/userSelectors';
import { useCreatePostMutation } from '../../../services/profile/profile.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import Screen from '../../../components/Screen';

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export const SlideRecordScreen = ({ navigation }: any) => {
  const selectedUserId = useSelector((state: any) => state.ui.selectedUserData)?._id;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const MAX_RECORDING_TIME = 60;
  const dispatch = useAppDispatch();
  const { token } = useSelector(tokensSelector);
  const cameraRef = useRef<Camera>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('front');
  const device = useCameraDevice(cameraType);
  const [remainingTime, setRemainingTime] = useState(MAX_RECORDING_TIME);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [isActive, setIsActive] = useState(true);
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

  const onFlipCameraPressed = useCallback(() => {
    setIsActive(false);
  }, [isActive]);
  useEffect(() => {
    if (!isActive) {
      cameraType === 'front' ? setCameraType('back') : setCameraType('front');
      setIsActive(true);
    }
    return () => {};
  }, [isActive]);

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };
  const { mutateAsync } = useCreatePostMutation();
  const createPost = (filesData: any) => {
    console.log(filesData.id, 'filesData ID');

    // Handle errors
    if (filesData?.status === 400) {
      toast.error('Unable to upload', {
        description: 'Your post contains inappropriate content.',
      });
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    if (filesData?.status !== 200 && filesData?.statusCode !== 200) {
      toast.error('Something went wrong.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    // Prepare request object
    const reqObj: any = {
      visibility: 'Private',
      receiver: selectedUserId,
    };

    // Extract media IDs from response
    let mediaId, thumbnailId;

    try {
      const responseData = filesData.resData?.data;
      console.log(responseData, 'responseData');
      if (responseData) {
        // Handle video and thumbnail from response
        if (responseData.data && responseData.data.video) {
          mediaId = responseData.data.video;
        } else if (responseData.data && responseData.data.media) {
          mediaId = responseData.data.media;
        }

        if (responseData.data && responseData.data.thumbnail) {
          thumbnailId = responseData.data.thumbnail;
        }
      }
    } catch (error) {
      console.error('Error extracting media IDs:', error);
    }

    // Add media and thumbnail to request
    if (mediaId) {
      reqObj['media'] = [{ mediaId: mediaId[0], mediaType: 'video/mp4' }];
    }

    if (thumbnailId) {
      reqObj['thumbnail'] = { mediaId: thumbnailId[0], mediaType: 'image/png' };
    }

    console.log('Post request object:', reqObj);

    // Call API to create post
    const receiverUserId = selectedUserId;
    mutateAsync(reqObj)
      .then((data: any) => {
        console.log('Post created successfully:', data);

        // Complete progress
        dispatch(completeProgress({ id: filesData?.id }));

        // Refresh chat list so this conversation appears at top
        dispatch(fetchChats(1));
        // Refresh messages for this chat so the new message is visible
        if (receiverUserId) {
          dispatch(resetPagination('messages'));
          dispatch(fetchMessages({ userId: receiverUserId, page: 1 }));
        }

        // Show success toast
        toast.success('Success', { description: 'Your video has been sent.', duration: 2000 });
      })
      .catch((err: any) => {
        toast.error(getApiErrorMessage(err));
        dispatch(completeProgress({ id: filesData?.id }));
      });
  };
  // In the uploadVideo function, modify the progress handling

  const uploadVideo = async () => {
    if (isLoading) return;
    if (ongoingUpload) {
      toast.error('An upload is already in progress.', {
        description: 'Please wait until it completes before trying again.',
        duration: 2000,
      });
      return;
    }

    // Generate tracking ID
    const id = generateUniqueId();

    // Add progress tracking
    dispatch(
      addPost({
        thumbnail: recordedVideo,
        id: id,
        isCompleted: false,
        progress: 0,
        userId: selectedUserId,
      })
    );

    // Navigate back
    navigation.goBack();

    try {
      let compressionProgress = 0;

      // Compress video first
      const result = await VideoCompressor.compress(
        recordedVideo,
        { compressionMethod: 'auto' },
        cProgress => {
          // Compression takes first 40% of the total progress
          const normalizedCompression = Math.max(0, Math.min(1, Number(cProgress) || 0));
          const progress = Math.round(normalizedCompression * 40);
          compressionProgress = Math.max(compressionProgress, progress);
          dispatch(updateProgress({ id, progress: compressionProgress }));
        }
      );

      let newVideoUri = result;

      // Create thumbnail
      const thumbnailResult = await createThumbnail({
        url: result,
        timeStamp: 1000,
      });

      // Update progress after thumbnail creation (45%)
      dispatch(updateProgress({ id, progress: 45 }));

      // Prepare upload data array
      const uploadData = [];

      // Process video path for iOS
      let processedVideoPath = newVideoUri;
      if (Platform.OS === 'ios') {
        if (newVideoUri.startsWith('file://')) {
          processedVideoPath = newVideoUri.replace('file://', '');
        }
        if (processedVideoPath.startsWith('/var/')) {
          processedVideoPath = processedVideoPath.replace('/var/', '/private/var/');
        }
        
        // Verify file exists before proceeding
        try {
          const videoExists = await RNFS.exists(processedVideoPath);
          if (!videoExists) {
            // Try alternative path
            const altPath = processedVideoPath.replace('/private/var/', '/var/');
            const altExists = await RNFS.exists(altPath);
            if (altExists) {
              processedVideoPath = altPath;
            } else {
              throw new Error('Slide video file not found');
            }
          }
        } catch (error) {
          console.error('Slide video file check error:', error);
          throw error;
        }
      } else {
        // Android - just remove file:// prefix if present
        processedVideoPath = newVideoUri.replace('file://', '');
      }

      // Validate processedVideoPath before wrapping
      if (!processedVideoPath || processedVideoPath.trim() === '') {
        throw new Error('Invalid processed video path');
      }

      // Add video
      uploadData.push({
        name: 'media',
        filename: newVideoUri?.split('/')?.pop(),
        type: mime.getType(newVideoUri),
        data: RNFetchBlob.wrap(processedVideoPath),
      });

      // Add thumbnail
      if (thumbnailResult?.path) {
        const thumbnailPath = thumbnailResult.path;
        
        // Validate thumbnail path
        if (!thumbnailPath || thumbnailPath.trim() === '') {
          console.warn('Invalid thumbnail path, skipping thumbnail upload');
        } else {
          uploadData.push({
            name: 'thumbnail',
            filename: thumbnailPath?.split('/')?.pop(),
            type: mime.getType(thumbnailPath) || 'image/jpeg',
            data: RNFetchBlob.wrap(thumbnailPath),
          });
        }
      }

      // Call uploadFile function with modified progress handler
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
        (postId, uploadProgress) => {
          // Network upload takes remaining 55% of the total progress
          const normalizedUpload = Math.max(0, Math.min(100, Number(uploadProgress) || 0));
          const totalProgress = Math.round(45 + normalizedUpload * 0.55);
          dispatch(
            updateProgress({
              id: postId,
              progress: totalProgress,
            })
          );
        },
        token
      );
    } catch (error) {
      console.error('Video upload error:', error);
      dispatch(completeProgress({ id }));
      toast.error('Upload failed', {
        description: 'There was an error uploading your video.',
        duration: 2000,
      });
    }
  };

  return (
    <Screen statusBarStyle="dark-content"><View style={{ flex: 1, backgroundColor: 'black' }}>
      <View className="flex-1 bg-black">
        <View
          style={{ marginTop: 20, flex: 1 }}
          className="overflow-hidden rounded-[30px] mt-4 border-white border relative"
        >
          {isActive &&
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
              <Text style={{ color: 'white', textAlign: 'center' }}>
                {renderPermissionMessage()}
              </Text>
            </View>
          )}
          {recordedVideo && (
            <Video
              source={{ uri: recordedVideo }}
              style={StyleSheet.absoluteFill}
              resizeMode={ResizeMode.COVER}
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
                onPress={onFlipCameraPressed}
              >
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
          }}
        >
          {!recordedVideo && (
            <TouchableOpacity
              disabled={!cameraPermission.hasPermission || !microphonePermission.hasPermission}
              className="w-20 h-20 bg-transparent border border-white rounded-full flex items-center justify-center"
              onPress={handleRecordPress}
            >
              <View className={`w-8 h-8 bg-red-500 ${!isRecording ? 'rounded-full' : 'w-6 h-6'}`} />
            </TouchableOpacity>
          )}
          {recordedVideo && !isLoading && (
            <TouchableOpacity
              className="bg-[#01e1f7] w-[70%] flex-row justify-center items-center py-2.5 rounded-3xl mb-2.5 mt-5"
              onPress={uploadVideo}
            >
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
    </View></Screen>
  );
};
