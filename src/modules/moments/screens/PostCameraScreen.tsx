import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Permissions from 'react-native-permissions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import FontAwesome6 from 'react-native-vector-icons/AntDesign';
import {
  Camera,
  useCameraDevice,
  useCameraFormat,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';
import MeetupAndJobButtons from '../components/MeetupAndJobButtons';
import PostCameraTabItem from '../components/PostCameraTabItem';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import usePickImageAndUpload from '../../../hooks/usePickImage';
import { useSelfieActions } from '../hooks/useSelfieActions';
import { useDispatch, useSelector } from 'react-redux';
import { allMomentsSelector } from '../../../store/moments/momentsSelectors';
import { addMoment, resetState } from '../../../store/moments/momentsSlice';
import { PostTypes } from '../../../types/MomentsTypes';
import { TEXT_POST_COLOR } from '../constants';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import mime from 'mime';
import Screen from '../../../components/Screen';

const getCheckPermissionPromise = async () => {
  if (Platform.OS === 'android') {
    return Promise.all([
      Permissions.check(Permissions.PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE),
      Permissions.check(Permissions.PERMISSIONS.ANDROID.READ_MEDIA_VIDEO),
    ]).then(
      ([readExternalStorage, readMediaVideo]) =>
        readExternalStorage === 'granted' && readMediaVideo === 'granted'
    );
  } else {
    const readExternalStorage = await Permissions.check(Permissions.PERMISSIONS.IOS.PHOTO_LIBRARY);
    const readMediaVideo = await Permissions.check(Permissions.PERMISSIONS.IOS.CAMERA);
    return readExternalStorage === 'granted' && readMediaVideo === 'granted';
  }
};

async function hasPermission() {
  const hasPermission = await getCheckPermissionPromise();
  if (hasPermission) {
    return true;
  }

  if (Platform.OS === 'android') {
    const statuses = await Permissions.requestMultiple([
      Permissions.PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      Permissions.PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
    ]);
    return (
      statuses[Permissions.PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE] === 'granted' &&
      statuses[Permissions.PERMISSIONS.ANDROID.READ_MEDIA_VIDEO] === 'granted'
    );
  } else {
    const [readExternalStorage, readMediaVideo] = await Promise.all([
      Permissions.request(Permissions.PERMISSIONS.IOS.PHOTO_LIBRARY),
      Permissions.request(Permissions.PERMISSIONS.IOS.CAMERA),
    ]);
    return readExternalStorage === 'granted' && readMediaVideo === 'granted';
  }
}

const PostCameraScreen = () => {
  const isFocused = useIsFocused(); // Add this to track screen focus
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [cameraType, setCameraType] = useState<any>('back');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(false); // Start as false to ensure proper initialization
  const [lastMedia, setLastMedia] = useState<string | null>(null);
  const [postTxt, setPostTxt] = useState('');
  const [postType, setPostType] = useState<PostTypes>('Video');
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { bottom, top } = useSafeAreaInsets();
  const moments = useSelector(allMomentsSelector);
  const device = useCameraDevice(cameraType);
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();

  // Simplified camera format
  const format = useCameraFormat(device, [
    { videoResolution: { width: 1280, height: 720 } },
    { fps: 30 },
  ]);

  const hasMicrophonePermission = useMemo(
    () => microphonePermission.hasPermission,
    [microphonePermission.hasPermission]
  );

  const {
    isRecording,
    onPressRecordButton,
    cameraRef,
    loading,
    setLoading,
    setIsRecording,
    setMediaType,
    elapsedTime,
  } = useSelfieActions(60, device);

  const isRecordingRef = useRef(isRecording);
  isRecordingRef.current = isRecording;
  const dispatch = useDispatch();
  const renderCount = useRef(0);

  // Handle camera activation based on screen focus
  useEffect(() => {
    // When screen gains focus, activate camera (with delay for transition)
    if (isFocused && cameraPermission.hasPermission && microphonePermission.hasPermission) {
      setTimeout(() => setIsActive(true), 300);
    } else {
      // When screen loses focus, deactivate camera immediately
      setIsActive(false);

      // If recording, stop it when navigating away
      if (isRecordingRef.current && cameraRef.current) {
        try {
          cameraRef.current.stopRecording();
          setIsRecording(false);
        } catch (error) {
          console.log('Error stopping recording on focus change:', error);
        }
      }
    }

    return () => {
      // Clean up when this effect runs again or component unmounts
      setIsActive(false);
    };
  }, [
    isFocused,
    cameraPermission.hasPermission,
    microphonePermission.hasPermission,
    setIsRecording,
  ]);

  // Improved camera flip handler with proper timing
  const onFlipCameraPressed = useCallback(() => {
    setIsActive(false);

    // Wait for camera to fully deactivate
    setTimeout(() => {
      setCameraType(prevType => (prevType === 'front' ? 'back' : 'front'));
      // Give time for device to change before reactivating
      setTimeout(() => setIsActive(true), 300);
    }, 300);
  }, []);

  // Handle device change
  useEffect(() => {
    if (device?.id && isFocused) {
      // Small delay to ensure device is ready
      setTimeout(() => setIsActive(true), 300);
    }
  }, [device?.id, isFocused]);

  const getLastMediaFromGallery = async () => {
    if (!(await hasPermission())) {
      return;
    }
    try {
      const result = await CameraRoll.getPhotos({
        first: 1,
        assetType: 'All',
      });

      if (result.edges?.length > 0) {
        const lastPhotoUri = result?.edges[0]?.node?.image?.uri;
        setLastMedia(lastPhotoUri);
      }
    } catch (error) {
      console.error('Error retrieving the last media from gallery:', error);
    }
  };

  const handleProceed = useCallback(() => {
    if (postType === 'Text' && !postTxt?.length) return;

    // Ensure camera is deactivated before navigation
    setIsActive(false);

    setTimeout(() => {
      setLoading(false);
      navigate('PostPreview', { postType, text: postTxt });
    }, 100);
  }, [navigate, postTxt, postType, setLoading]);

  const formatTime = useCallback((time: number) => {
    const newTime = 60 - time;
    const minutes = Math.floor(newTime / 60);
    const seconds = newTime % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }, []);

  useEffect(() => {
    if (!moments?.length || renderCount.current === 1) return;

    handleProceed();
  }, [moments, handleProceed]);

  useEffect(() => {
    if (!pickedImage) return;

    const isVideo = mime.getType(pickedImage.uri)?.toLowerCase()?.includes('video');

    dispatch(
      addMoment({
        type: !isVideo ? 'PHOTO' : 'VIDEO',
        localUri: pickedImage.uri,
        base64: pickedImage?.base64 || '',
      })
    );

    handleProceed();
  }, [pickedImage, dispatch, handleProceed]);

  const getPermissions = useCallback(async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }

    getLastMediaFromGallery();
  }, [cameraPermission, microphonePermission]);

  // Improved initialization logic
  useEffect(() => {
    const setupCamera = async () => {
      setMediaType('VIDEO');
      dispatch(resetState());
      await getPermissions();
    };

    setupCamera();

    // Comprehensive cleanup function
    return () => {
      // Ensure camera is deactivated
      setIsActive(false);

      // Stop recording if active
      if (isRecordingRef.current && cameraRef.current) {
        try {
          cameraRef.current.stopRecording();
          setIsRecording(false);
        } catch (error) {
          console.log('Error stopping recording on unmount:', error);
        }
      }

      // Reset state
      dispatch(resetState());
    };
  }, [getPermissions, dispatch, setMediaType, setIsRecording]);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // Deactivate camera when app goes to background
        setIsActive(false);

        // Stop recording if active
        if (isRecordingRef.current && cameraRef.current) {
          try {
            cameraRef.current.stopRecording();
            setIsRecording(false);
          } catch (error) {
            console.log('Error stopping recording on app state change:', error);
          }
        }
      } else if (nextAppState === 'active' && isFocused) {
        // Only reactivate if screen is focused
        setTimeout(() => setIsActive(true), 300);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isFocused, setIsRecording]);

  // Handle post type changes
  const handlePostTypeChange = useCallback(
    (newType: PostTypes) => {
      setIsActive(false);
      setPostType(newType);
      setMediaType(newType === 'Photo' ? 'PHOTO' : 'VIDEO');

      // Allow time for state to update before reactivating
      setTimeout(() => setIsActive(true), 300);
    },
    [setMediaType]
  );

  return (
    <Screen
      background="black"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <View className="flex-1 justify-between bg-black">
        {device && isActive ? (
          <View style={StyleSheet.absoluteFill}>
            <Camera
              device={device}
              isActive={isActive}
              video={postType === 'Video'}
              photo={postType === 'Photo'}
              format={format}
              onInitialized={() => setIsInitialized(true)}
              onError={error => console.error('Camera error:', error)}
              ref={cameraRef}
              audio={hasMicrophonePermission}
              style={StyleSheet.absoluteFill}
            />
          </View>
        ) : (
          <View className="items-center justify-center flex-1 mx-6" style={StyleSheet.absoluteFill}>
            {device ? (
              <ActivityIndicator color={'#FF9134'} size={'large'} animating={true} />
            ) : (
              <Text className="text-center text-white text-[16px]">
                Camera not available or permission not granted
              </Text>
            )}
          </View>
        )}
        {loading && postType === 'Photo' ? (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}
          >
            <ActivityIndicator color={'white'} />
            <Text className="text-white text-1 ml-2">Capturing</Text>
          </View>
        ) : null}

        {pickingLoading ? (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}
          >
            <ActivityIndicator color={'white'} />
          </View>
        ) : null}
        {postType === 'Text' && (
          <>
            <View
              style={{ backgroundColor: TEXT_POST_COLOR }}
              className={`w-full h-full z-40`}
            ></View>
            <TextInput
              value={postTxt}
              onChangeText={setPostTxt}
              style={{
                position: 'absolute',
                top: '35%',
                zIndex: 9999,
                fontSize: 19,
                alignSelf: 'center',
                color: 'black',
                textAlign: 'center',
              }}
              placeholder="Type something"
              cursorColor="black"
            />
          </>
        )}
        <View
          className={`flex-1 justify-between px-6`}
          style={{ paddingBottom: bottom || 16, paddingTop: top }}
        >
          <Header
            showBackIcon
            backIconColor="white"
            onPressRight={postType !== 'Text' ? onFlipCameraPressed : handleProceed}
            rightComponent={
              postType !== 'Text' ? (
                <FontAwesome6 style={{ paddingTop: 3 }} name="sync" size={22} color="#fff" />
              ) : (
                <Pressable>
                  <Text
                    className={text({
                      type: postTxt ? 'r14' : 'm14',
                      class: !postTxt ? 'text-black opacity-30' : 'text-white',
                    })}
                  >
                    Next
                  </Text>
                </Pressable>
              )
            }
          />
          <View>
            {isRecording ? (
              <Text
                style={{
                  alignSelf: 'center',
                  color: 'white',
                }}
              >
                {formatTime(elapsedTime)}
              </Text>
            ) : (
              <View className="flex-row self-center" style={{ paddingLeft: 55 }}>
                <PostCameraTabItem
                  onPress={() => handlePostTypeChange('Photo')}
                  isActive={postType === 'Photo'}
                >
                  Photo
                </PostCameraTabItem>
                <PostCameraTabItem
                  onPress={() => handlePostTypeChange('Video')}
                  isActive={postType === 'Video'}
                >
                  Video
                </PostCameraTabItem>
              </View>
            )}
            <View className="flex-row justify-between items-center mt-9">
              <TouchableOpacity className="items-center">
                <Text className={text({ type: 'm12', class: 'text-white mt-1.5' })}>
                  {'             '}
                </Text>
              </TouchableOpacity>

              <Pressable
                className="bg-white w-20 h-20 rounded-[40px] items-center justify-center"
                onPress={() => {
                  if (postType === 'Photo') setLoading(true);
                  if (postType === 'Photo' || postType === 'Video') {
                    onPressRecordButton();
                  }
                }}
              >
                <View
                  className={`${
                    postType === 'Photo'
                      ? 'bg-white border-[0px]'
                      : `${isRecording ? 'bg-red-600' : 'bg-saffron'} border-[3px]`
                  } w-16 rounded-[32px] h-16`}
                  style={{
                    opacity: postType === 'Text' ? 0.5 : 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {loading && postType === 'Video' && <ActivityIndicator />}
                </View>
              </Pressable>
              <TouchableOpacity onPress={() => pickImage('mixed')} className="items-center">
                {lastMedia && (
                  <View
                    style={{
                      borderWidth: 2,
                      borderColor: 'white',
                      borderRadius: 8,
                      overflow: 'hidden',
                    }}
                  >
                    <Image
                      source={{ uri: lastMedia }}
                      className="w-10 h-10 border-2 border-white"
                    />
                  </View>
                )}
                <Text className={text({ type: 'm12', class: 'text-white mt-1.5' })}>Upload</Text>
              </TouchableOpacity>
            </View>
            <View className="mt-5">
              <MeetupAndJobButtons isAbsolute={false} flow="post" />
            </View>
          </View>
        </View>
      </View>
    </Screen>
  );
};

export default PostCameraScreen;
