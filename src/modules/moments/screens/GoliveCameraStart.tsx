import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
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
import Octicons from 'react-native-vector-icons/Octicons';
import LiveTitleModal from '../components/LiveTitleModal';
import SellLiveModal from '../components/SellLiveModal';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Icons from '../../../components/Icons';
import CreatorErrorModal from '../components/CreatorErrorModal';
import Api from '../../../services/Api';
import { setChannelName, setStreamCreatedBy, setStreamToken } from '../../../store/golive';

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

const GoliveCameraStart = ({ navigation, route }: any) => {
  const { sellLive, foodeItem, menuId, menuID } = route?.params;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [cameraType, setCameraType] = useState<any>('back');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isVisibleSellLiveModal, setIsVisibleSellLiveModal] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [lastMedia, setLastMedia] = useState<string | null>(null);
  const [postTxt, setPostTxt] = useState('');
  const [isLiveText, setIsLiveText] = useState(false);
  const [activeButton, setActiveButton] = useState('');
  const [liveTextValue, setLiveTextValue] = useState('Hi, I am going live now. Join me!');
  const [postType, setPostType] = useState<PostTypes>('Video');
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { bottom } = useSafeAreaInsets();
  const moments = useSelector(allMomentsSelector);
  const device = useCameraDevice(cameraType);
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();
  const [creatorModal, setCreatorModal] = React.useState<boolean>(false);
  const format = useCameraFormat(device, [{ fps: 30 }]);
  const [linkedStore, setLinkedStore] = useState<any>([]);
  const [activeSellLiveButton, setActiveSellLiveButton] = useState(false);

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
    if (device?.id) {
      // Small delay to ensure device is ready
      setTimeout(() => setIsActive(true), 300);
    }
  }, [device?.id]);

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
      
      // Only activate camera after permissions are confirmed
      if (cameraPermission.hasPermission && microphonePermission.hasPermission) {
        setTimeout(() => setIsActive(true), 300);
      }
    };
    
    setupCamera();
    
    return () => {
      setIsActive(false);
      if (isRecordingRef.current && cameraRef.current) {
        try {
          cameraRef.current.stopRecording();
        } catch (error) {
          console.log('Error stopping recording on unmount:', error);
        }
      }
      setIsActive(false);
      dispatch(resetState());
    };
  }, [getPermissions, dispatch, setMediaType, cameraPermission.hasPermission, microphonePermission.hasPermission]);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background') {
        setIsActive(false);
      } else if (nextAppState === 'active') {
        // Small delay when coming back to foreground
        setTimeout(() => setIsActive(true), 300);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const CreatGoLive = async () => {
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [],
    };
    const response: any = await Api.createGoLive(data);
    if (response?.statusCode) {
      dispatch(setChannelName(response?.data?.stream?.channelName));
      dispatch(setStreamToken(response?.data?.stream?.streamToken));

      navigation.navigate('GoLiveCountDown', { mainHost: true });
    }
  };

  const CreatSellLive = async () => {
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [{ mediaType: 'image/jpeg', mediaId: '1bc0cda3-cee3-44b2-63ab-d84d24f4e200' }],
      streamType: 'sell',
      linkedShop: menuID,
      menu: menuId,
    };
    const response: any = await Api.createGoLive(data);
    if (response?.statusCode) {
      dispatch(setChannelName(response?.data?.stream?.channelName));
      dispatch(setStreamToken(response?.data?.stream?.streamToken));
      dispatch(setStreamCreatedBy(response?.data?.stream?.createdBy));

      navigation.navigate('GoLiveCountDown', { sellLive: true, menuID });
    }
  };

  const getAllLinkedSTore = async () => {
    try {
      const response: any = await Api.getLinkedBusiness();
      if (response?.data.length) {
        navigate('LinkStore', {
          linkedStore: response?.data,
        });
      }
    } catch (error) {
      console.log('🚀 ~ getAllLinkedSTore ~ error:', error);
      if (error) {
        setActiveSellLiveButton(true);
      }
    }
  };
  
  return (
    <View className="flex-1 bg-black">
      {/* Camera View - This is the new component we're adding */}
      {device && isActive ? (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isActive}
          video={true}
          format={format}
          onInitialized={() => setIsInitialized(true)}
          ref={cameraRef}
          audio={hasMicrophonePermission}
        />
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
      
      {/* UI Overlay */}
      <View className="py-8 px-5 flex-1">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons.ArrowLeftIcon color={'#fff'} />
          </TouchableOpacity>
          <Text className={`${text({ type: 'm18' })} text-white`}>Live</Text>
          <TouchableOpacity onPress={onFlipCameraPressed}>
            <AntDesign style={{ paddingTop: 3 }} name="sync" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        
        <View className="items-center justify-end flex-1 mb-10">
          <View className="flex-row items-center justify-between w-full">
            <TouchableOpacity
              className="bg-[#FFFFFF] h-[100px] w-[72px] p-2 rounded-[10px] items-center justify-between"
              onPress={() => {
                if (activeButton === 'Sell') {
                  navigate('GoLiveCover', {
                    liveTextValue,
                    sellLive: true,
                    menuID,
                    menuId,
                  });
                } else {
                  navigate('GoLiveCover', {
                    liveTextValue,
                    sellLive: false,
                    menuID,
                    menuId,
                  });
                }
              }}>
              <Text className="text-[10px] text-black">Add Cover</Text>
              <Image source={require('../../../../assets/images/cover-icon.png')} />
            </TouchableOpacity>
            <View className="min-h-[100px] rounded-xl w-[75%] bg-[#2e2e2e] py-2 px-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-[#8a8a8a]">{sellLive ? 'Catching title' : 'Live Title'}</Text>
                <TouchableOpacity onPress={() => setIsLiveText(true)}>
                  <Text className="text-white -tracking-tight">Edit</Text>
                </TouchableOpacity>
              </View>
              <View className="my-4">
                <Text
                  className="text-white text-center -tracking-tight"
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {liveTextValue}
                </Text>
              </View>
            </View>
          </View>
        </View>
        
        <View className="items-center justify-end mb-10">
          {!sellLive && !activeSellLiveButton ? (
            <TouchableOpacity
              onPress={CreatGoLive}
              className="bg-white h-[56px] rounded-full flex-row w-[306px] items-center justify-center">
              <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
              <Text className="text-[26.26px] text-black">Go Live</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={CreatSellLive}
              className="bg-white h-[56px] flex-row rounded-full w-[306px] items-center justify-center">
              <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
              <Text className="text-[26.26px] text-black ml-[4px]">Sell Live</Text>
            </TouchableOpacity>
          )}
          <View className="flex-row items-center gap-4 mt-1">
            <TouchableOpacity
              onPress={() => {
                setActiveButton('Casual');
              }}>
              <Text className={`text-white ${activeButton === 'Casual' && 'text-[#383838]'}`}>
                Casual
              </Text>
            </TouchableOpacity>
            <View className="h-[15px] w-[2px] bg-white" />
            <TouchableOpacity
              onPress={() => {
                setActiveButton('Sell');
                getAllLinkedSTore();
              }}>
              <Text className={`text-white ${activeButton === 'Sell' && 'text-[#383838]'}`}>
                Sell
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <LiveTitleModal
          visible={isLiveText}
          setIsVisible={setIsLiveText}
          liveTextValue={liveTextValue}
          setLiveTextValue={setLiveTextValue}
        />
        <SellLiveModal
          isVisibleSellLiveModal={isVisibleSellLiveModal}
          setIsVisibleSellLiveModal={setIsVisibleSellLiveModal}
        />
        <CreatorErrorModal
          visible={creatorModal}
          setIsVisible={setCreatorModal}
          heading="Notice"
          para="You need to be a creator to be able to sell live on iHolda."
          buttonText="Link Store"
          buttontext2="Close"
          button2={true}
          onpress={() => {
            setCreatorModal(false);
            navigation.navigate('LinkStore');
          }}
          onpress2={() => setCreatorModal(false)}
        />
      </View>
    </View>
  );
};

export default GoliveCameraStart;