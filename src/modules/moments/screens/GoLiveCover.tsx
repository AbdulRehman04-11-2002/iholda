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
import { useIsFocused } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import { height, width } from '../../../utils/helpers';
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
import usePickImageAndUpload from '../../../hooks/usePickImage';
import { useSelfieActions } from '../hooks/useSelfieActions';
import { useDispatch, useSelector } from 'react-redux';
import { allMomentsSelector } from '../../../store/moments/momentsSelectors';
import { addMoment, resetState } from '../../../store/moments/momentsSlice';
import { PostTypes } from '../../../types/MomentsTypes';
import { TEXT_POST_COLOR } from '../constants';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import * as RNFS from '@dr.pogodin/react-native-fs';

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

const GoLiveCover = ({ route, navigation }: any) => {
  const { liveTextValue, sellLive, menuID, menuId } = route?.params;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [cameraType, setCameraType] = useState<any>('back');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [lastMedia, setLastMedia] = useState<string | null>(null);
  const [postTxt, setPostTxt] = useState('');
  const [postType, setPostType] = useState<PostTypes>('Photo');
  const isFocused = useIsFocused();
  const { bottom } = useSafeAreaInsets();
  const moments = useSelector(allMomentsSelector);
  const device = useCameraDevice(cameraType);
  const { pickImage, pickedImage, pickingLoading, setPickedImage } = usePickImageAndUpload();
  console.log('🚀 ~ GoLiveCover ~ pickImage:', pickImage);
  const format = useCameraFormat(device, [{ fps: 30 }]);
  const hasMicrophonePermission = useMemo(
    () => Camera.getMicrophonePermissionStatus() === 'granted',
    []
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

  const onFlipCameraPressed = useCallback(() => {
    setIsActive(false);
    setCameraType((prevType: string) => (prevType === 'front' ? 'back' : 'front'));
  }, [isFocused]);

  useEffect(() => {
    if (!isActive && isFocused) {
      setIsActive(true);
    }
  }, [isActive, isFocused]);

  useEffect(() => {
    setIsActive(isFocused);
  }, [isFocused]);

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

  //   const handleProceed = useCallback(() => {
  //     if (postType === 'Text' && !postTxt?.length) return;
  //     setTimeout(() => {
  //       setLoading(false);
  //       navigate('PostPreview', { postType, text: postTxt });
  //     }, 100);
  //   }, [navigate, postTxt, postType, setLoading]);

  const formatTime = useCallback((time: number) => {
    const newTime = 60 - time;
    const minutes = Math.floor(newTime / 60);
    const seconds = newTime % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }, []);

  //   useEffect(() => {
  //     if (!moments?.length || renderCount.current === 1) return;

  //     handleProceed();
  //   }, [moments, handleProceed]);

  useEffect(() => {
    if (!pickedImage) return;

    // Use replace so this camera screen is removed from stack and releases camera resources.
    setIsActive(false);
    navigation.replace('GoLive', {
      imageUri: pickedImage?.uri,
      liveTextValue,
      sellLive,
      menuID,
      menuId,
    });

    // handleProceed();
  }, [pickedImage, dispatch, navigation, liveTextValue, sellLive, menuID, menuId]);

  const getPermissions = useCallback(async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }

    getLastMediaFromGallery();
  }, [cameraPermission, microphonePermission]);

  useEffect(() => {
    setMediaType('PHOTO');

    dispatch(resetState());

    getPermissions();

    return () => {
      dispatch(resetState());
    };
  }, [getPermissions, dispatch, setMediaType]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background') {
        setIsActive(false);
      } else if (nextAppState === 'active') {
        setIsActive(isFocused);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
  const takeShot = async () => {
    setLoading(true);
    try {
      const photo = await cameraRef?.current?.takePhoto({});
      if (!photo) return;

      const rawPath = photo.path || '';
      const filePath = rawPath.startsWith('file://') ? rawPath.replace('file://', '') : rawPath;
      const base64 = await RNFS.readFile(filePath, 'base64');
      const normalizedUri = rawPath.startsWith('file://') ? rawPath : `file://${rawPath}`;
      const extension = filePath.split('.').pop()?.toLowerCase();
      const format = extension === 'png' ? 'png' : extension === 'webp' ? 'webp' : 'jpg';
      const mimeType = format === 'jpg' ? 'image/jpeg' : `image/${format}`;

      setPickedImage({
        uri: normalizedUri,
        base64: `data:${mimeType};base64,${base64}`,
        format,
        type: mimeType,
      });
    } catch (error) {
      console.error('Error taking photo:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <View className="flex-1  justify-between bg-black">
        {device && isActive ? (
          <View style={StyleSheet.absoluteFill}>
            <Camera
              device={device}
              isActive={isActive && isFocused}
              video={true}
              photo={true}
              format={Platform.OS === 'ios' ? undefined : format}
              onInitialized={() => setIsInitialized(true)}
              ref={cameraRef}
              audio={hasMicrophonePermission}
              style={
                isInitialized
                  ? {
                      width,
                      height,
                    }
                  : StyleSheet.absoluteFill
              }
            />
          </View>
        ) : (
          <View className="items-center justify-center flex-1 mx-6" style={StyleSheet.absoluteFill}>
            {isActive ? (
              <Text className="text-center text-white text-[16px]">
                Camera not available or permission not granted
              </Text>
            ) : (
              <ActivityIndicator color={'#FF9134'} size={'large'} animating={true} />
            )}
          </View>
        )}
        {loading && postType === 'Photo' ? (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}>
            <ActivityIndicator color={'white'} />
            <Text className="text-white text-1 ml-2">Capturing</Text>
          </View>
        ) : null}

        {pickingLoading ? (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}>
            <ActivityIndicator color={'white'} />
          </View>
        ) : null}
        {postType === 'Text' && (
          <>
            <View
              style={{ backgroundColor: TEXT_POST_COLOR }}
              className={`w-full h-full z-40`}></View>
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
          className={`flex-1 justify-between px-6 py-6`}
          style={{ width: width, height: height, paddingBottom: bottom || 16 }}>
          <Header
            backIconColor="white"
            onPressRight={onFlipCameraPressed}
            rightComponent={
              postType !== 'Text' ? (
                <FontAwesome6 style={{ paddingTop: 3 }} name="sync" size={22} color="#fff" />
              ) : (
                <Pressable>
                  <Text
                    className={text({
                      type: postTxt ? 'r14' : 'm14',
                      class: !postTxt ? 'text-black opacity-30' : 'text-white',
                    })}>
                    Next
                  </Text>
                </Pressable>
              )
            }
          />
          <View className="mb-12">
            <View className="flex-row justify-between items-center mt-9">
              <TouchableOpacity>
                <Text className={text({ type: 'm15', class: 'text-white mt-1.5' })}>Cancel</Text>
              </TouchableOpacity>

              <Pressable
                className="bg-white w-20 h-20 rounded-[40px] items-center justify-center"
                onPress={() => {
                  if (postType === 'Photo' || postType === 'Video') {
                    takeShot();
                  }
                }}>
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
                  }}>
                  {loading && postType === 'Video' && <ActivityIndicator />}
                </View>
              </Pressable>
              <TouchableOpacity onPress={() => pickImage('photo')} className="items-center">
                {lastMedia && (
                  <View
                    style={{
                      borderWidth: 2,
                      borderColor: 'white',
                      borderRadius: 8,
                      overflow: 'hidden',
                    }}>
                    <Image
                      source={{ uri: lastMedia }}
                      className="w-10 h-10 border-2 border-white"
                    />
                  </View>
                )}
                <Text className={text({ type: 'm15', class: 'text-white mt-1.5' })}>Upload</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default GoLiveCover;
