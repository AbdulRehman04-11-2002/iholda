import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Permissions from 'react-native-permissions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useNavigation } from '@react-navigation/native';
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
import Spinner from 'react-native-loading-spinner-overlay';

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
    // For iOS, handle permissions accordingly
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
    // For iOS, handle permissions accordingly
    const [readExternalStorage, readMediaVideo] = await Promise.all([
      Permissions.request(Permissions.PERMISSIONS.IOS.PHOTO_LIBRARY),
      Permissions.request(Permissions.PERMISSIONS.IOS.CAMERA),
    ]);
    return readExternalStorage === 'granted' && readMediaVideo === 'granted';
  }
}
const PostCameraScreen = () => {
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [cameraType, setCameraType] = useState<any>('back');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [lastMedia, setLastMedia] = useState<string | null>(null);
  const [postTxt, setPostTxt] = useState('');
  const [postType, setPostType] = useState<PostTypes>('Video');
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { bottom } = useSafeAreaInsets();
  const moments = useSelector(allMomentsSelector);
  const device = useCameraDevice(cameraType);
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();
  console.log('🚀 ~ PostCameraScreen ~ pickingLoading:', pickingLoading);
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
    setloading,
    setIsRecording,
    setMediaType,
    recordTimeCounter,
  } = useSelfieActions(60, device);
  const isRecordingRef = useRef(isRecording);
  isRecordingRef.current = isRecording;
  const dispatch = useDispatch();
  const renderCount = useRef(0);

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
        console.log('Last photo URI:', lastPhotoUri);
        setLastMedia(lastPhotoUri);
      } else {
        console.log('No photos found in the gallery.');
      }
    } catch (error) {
      console.error('Error retrieving the last media from gallery:', error);
    }
  };

  const handleProceed = () => {
    if (postType === 'Text' && !postTxt?.length) return;
    setTimeout(() => {
      setloading(false);
      navigate('PostPreview', { postType, text: postTxt });
    }, 100);
  };

  const formatTime = (time: number) => {
    const newTime = 61 - time;
    console.log(time, newTime);
    const minutes = Math.floor(newTime / 60);
    const seconds = newTime % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    // const minutes = Math.floor(time / 60);
    // const seconds = time % 60;
    // const formattedMinutes = 1 - minutes; // Adjust minutes to show 0 to 1
    // const formattedSeconds = seconds < 10 ? `0${seconds}` : seconds;
    // return `${formattedMinutes}:${formattedSeconds}`;
  };
  // useEffect(() => {
  //   renderCount.current += 1;
  //   console.log('Component has rendered:', renderCount.current, 'times');
  // });

  useEffect(() => {
    console.log('🚀 ~ moments.length:', moments?.length);
    if (!moments?.length || renderCount.current === 1) return;

    handleProceed();
  }, [moments]);

  useEffect(() => {
    console.log('🚀 ~ pickedImage:', pickedImage);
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
  }, [pickedImage]);

  const getPermissions = async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }

    getLastMediaFromGallery();
  };

  useEffect(() => {
    setMediaType('VIDEO');

    dispatch(resetState());

    getPermissions();

    // getLastMediaFromGallery();

    return () => {
      // if (isRecordingRef.current) onPressRecordButton();
      dispatch(resetState());
    };
  }, []);

  return (
    <>
      <View className="flex-1  justify-between bg-black">
        {device && isActive ? (
          <SafeAreaView style={StyleSheet.absoluteFill}>
            <Camera
              device={device}
              isActive={isActive}
              video={true}
              photo={true}
              format={Platform.OS === 'ios' ? undefined : format}
              onInitialized={() => setIsInitialized(true)}
              ref={cameraRef}
              audio={hasMicrophonePermission}
              // style={StyleSheet.absoluteFill}
              style={
                isInitialized
                  ? StyleSheet.absoluteFill
                  : {
                      flex: 0,
                    }
              }
            />
          </SafeAreaView>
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
          className={`flex-1 justify-between px-6`}
          style={{ width: width, height: height, paddingBottom: bottom || 16 }}>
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
                    })}>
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
                }}>
                {formatTime(recordTimeCounter)}
              </Text>
            ) : (
              <View className="flex-row self-center" style={{ paddingLeft: 55 }}>
                <PostCameraTabItem
                  onPress={() => {
                    setIsActive(false);
                    setPostType('Photo');
                    setMediaType('PHOTO');
                    setIsActive(true);
                  }}
                  isActive={postType === 'Photo'}>
                  Photo
                </PostCameraTabItem>
                <PostCameraTabItem
                  onPress={() => {
                    setIsActive(false);
                    setPostType('Video');
                    setMediaType('VIDEO');
                    setIsActive(true);
                  }}
                  isActive={postType === 'Video'}>
                  Video
                </PostCameraTabItem>
                {/* <PostCameraTabItem isActive={postType === 'Text'} >
                
              </PostCameraTabItem> */}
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
                  if (postType === 'Photo') setloading(true);
                  if (postType === 'Photo' || postType === 'Video') {
                    // setIsRecording(!isRecording);
                    onPressRecordButton();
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
              <TouchableOpacity onPress={() => pickImage('mixed')} className="items-center">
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
                <Text className={text({ type: 'm12', class: 'text-white mt-1.5' })}>Upload</Text>
              </TouchableOpacity>
            </View>
            <View className="mt-5">
              <MeetupAndJobButtons isAbsolute={false} flow="post" />
            </View>
          </View>
        </View>
      </View>
    </>
  );
};

export default PostCameraScreen;
