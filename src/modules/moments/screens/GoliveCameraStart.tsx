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
import { NavigationProp, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import { height, width } from '../../../utils/helpers';
import socketService from '../../../services/client/Socket';
// import FontAwesome6 from 'react-native-vector-icons/AntDesign';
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
import { userSelector } from '../../../store/auth/userSelectors';
import { toast } from 'sonner-native';
import { useLinkedBusinessesQuery } from '../../../services/moments/moments.query';
import { SOCKET_EVENTS } from '../../../services/socket/events';
import { buildCreateStreamPayload } from '../../../services/socket/live';
import { useCreateStreamSocket } from '../hooks/useCreateStreamSocket';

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
  console.log('🚀 ~ GoliveCameraStart ~ activeButton:', activeButton);
  const [liveTextValue, setLiveTextValue] = useState('Hi, I am going live now. Join me!');
  console.log('🚀 ~ GoliveCameraStart ~ liveTextValue:', liveTextValue);
  const [postType, setPostType] = useState<PostTypes>('Video');
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { bottom } = useSafeAreaInsets();
  const moments = useSelector(allMomentsSelector);
  const device = useCameraDevice(cameraType);
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();
  const [creatorModal, setCreatorModal] = React.useState<boolean>(false);
  const [eligibilityModal, setEligibilityModal] = React.useState<boolean>(false);
  const [eligibilityMessage, setEligibilityMessage] = React.useState<string>('');
  const format = useCameraFormat(device, [{ fps: 30 }]);
  const [linkedStore, setLinkedStore] = useState<any>([]);
  const [activeSellLiveButton, setActiveSellLiveButton] = useState(false);
  const { user }: any = useSelector(userSelector);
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
  const linkedBusinessesQuery = useLinkedBusinessesQuery(false);
  const renderCount = useRef(0);
  const defaultCoverMediaId =
    'https://res.cloudinary.com/dov1jn7bg/image/upload/v1742850197/file_c0zynk.jpg';

  useCreateStreamSocket({
    menuID,
    navigation,
    onLoadingChange: setLoading,
    onError: (errorMessage?: string) => {
      setActiveButton('');
      if (errorMessage) {
        setEligibilityMessage(errorMessage);
        setEligibilityModal(true);
      }
    },
  });

  const onFlipCameraPressed = useCallback(() => {
    setIsActive(false);
    setCameraType((prevType: string) => (prevType === 'front' ? 'back' : 'front'));
  }, []);

  useEffect(() => {
    if (!isActive) {
      setIsActive(true);
    }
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

  useEffect(() => {
    setMediaType('VIDEO');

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
        setIsActive(true);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const CreatGoLive = async () => {
    if (activeButton === '') {
      toast.error('Please select type of live casual or sell', { duration: 3000 });
      return;
    }
    setLoading(true);
    const payload = buildCreateStreamPayload({
      text: liveTextValue,
      mediaId: defaultCoverMediaId,
      userId: user?._id,
      streamType: 'casual',
    });
    console.log(payload, 'createstreamm');
    socketService.emit(SOCKET_EVENTS.CREATE_STREAM, payload);
  };

  const CreatSellLive = async () => {
    setLoading(true);
    const payload = buildCreateStreamPayload({
      text: liveTextValue,
      mediaId: defaultCoverMediaId,
      streamType: 'sell',
      linkedShop: menuID,
      menu: menuId,
      userId: user?._id,
    });

    console.log(payload, 'Streamdata');

    socketService.emit(SOCKET_EVENTS.CREATE_STREAM, payload);

    //   dispatch(setChannelName(response?.data?.channelName));
    //   dispatch(setStreamToken(response?.data?.streamToken));
    //   dispatch(setStreamCreatedBy(response?.data?.createdBy));
    //   dispatch(setStreamId(response?.data?._id));
    //   navigation.navigate('GoLiveCountDown', { sellLive: true, menuID });

    // console.log('🚀 ~ CreatGoLive ~ response:', response);
  };

  const getAllLinkedSTore = async () => {
    try {
      const result = await linkedBusinessesQuery.refetch();
      const linkedStore = result.data?.data ?? [];
      if (linkedStore.length) {
        navigate('LinkStore', {
          linkedStore,
        });
      }
    } catch (error: any) {
      console.log('🚀 ~ getAllLinkedSTore ~ error:', error);

      let errorMessage = 'Something went wrong';

      try {
        const parsedError = JSON.parse(error.message);
        errorMessage = parsedError.message || errorMessage;
      } catch (parseError) {
        // fallback if error.message isn't a JSON string
        errorMessage = error.message || errorMessage;
      }
      setActiveButton('');
      toast.error(errorMessage, { duration: 3000 });
    }
  };
  return (
    <View className="flex-1 bg-black">
      <View className="py-8 px-5 flex-1">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icons.ArrowLeftIcon color={'#fff'} />
          </TouchableOpacity>
          {/* <View /> */}
          <Text className={`${text({ type: 'm18' })} text-white`}>Live</Text>
          <AntDesign style={{ paddingTop: 3 }} name="sync" size={22} color="#fff" />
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
              }}
            >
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
                  ellipsizeMode="tail"
                >
                  {liveTextValue}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View className="items-center justify-end mb-10">
          {activeButton === 'Casual' ? (
            <TouchableOpacity
              onPress={CreatGoLive}
              className="bg-white h-[56px] rounded-full flex-row w-[306px] items-center justify-center"
            >
              <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
              <Text className="text-[26.26px] text-black">Go Live</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                // navigate('GoLiveCountDown', { foodeItem })
                CreatSellLive();
              }}
              className="bg-white h-[56px] flex-row rounded-full w-[306px] items-center justify-center"
            >
              <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
              <Text className="text-[26.26px] text-black ml-[4px]">Sell Live</Text>
            </TouchableOpacity>
          )}
          <View className="flex-row items-center mt-1">
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
              className="px-4 py-2"
              onPress={() => {
                setActiveButton('Casual');
              }}
            >
              <Text className={`text-[18px] font-medium ${activeButton === 'Casual' ? 'text-white' : 'text-[#383838]'}`}>
                Casual
              </Text>
            </TouchableOpacity>
            <View className="h-[15px] w-[2px] bg-white" />
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
              className="px-4 py-2"
              onPress={() => {
                setActiveButton('Sell');
                getAllLinkedSTore();
              }}
            >
              <Text className={`text-[18px] font-medium ${activeButton === 'Sell' ? 'text-white' : 'text-[#383838]'}`}>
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
        <CreatorErrorModal
          visible={eligibilityModal}
          setIsVisible={setEligibilityModal}
          heading="Notice!"
          para={eligibilityMessage}
          buttonText="Close"
          onpress={() => setEligibilityModal(false)}
        />
      </View>
    </View>
  );
};

export default GoliveCameraStart;
