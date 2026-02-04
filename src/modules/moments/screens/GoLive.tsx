import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { Camera, useCameraDevice, useCameraPermission, useMicrophonePermission } from 'react-native-vision-camera';
import SellLiveModal from '../components/SellLiveModal';
import Icons from '../../../components/Icons';
import CreatorErrorModal from '../components/CreatorErrorModal';
import { useDispatch, useSelector } from 'react-redux';
import {
  setChannelName,
  setStreamCreatedBy,
  setStreamId,
  setStreamToken,
} from '../../../store/golive';
import { userSelector } from '../../../store/auth/userSelectors';
import { toast } from 'sonner-native';
import socketService from '../../../services/client/Socket';
import { useLinkedBusinessesQuery } from '../../../services/moments/moments.query';

const GoLive = ({ navigation, route }: any) => {
  const { imageUri, liveTextValue, sellLive, menuID, menuId } = route.params ?? {};
  const { user }: any = useSelector(userSelector);
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const [rotateCamera, setRotateCamera] = React.useState<'back' | 'front'>('back');
  const [isVisibleSellLiveModal, setIsVisibleSellLiveModal] = React.useState<boolean>(false);
  const [creatorModal, setCreatorModal] = React.useState<boolean>(false);
  const [activeButton, setActiveButton] = useState('');
  const [loading, setLoading] = useState(false);

  const devices = useCameraDevice(rotateCamera);
  const device = devices;
  const dispatch = useDispatch();
  const linkedBusinessesQuery = useLinkedBusinessesQuery(false);

  const requestPermissions = useCallback(async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }
  }, [cameraPermission, microphonePermission]);

  useEffect(() => {
    requestPermissions();
  }, [requestPermissions]);

  useEffect(() => {
    const onCreateStream = (data: any) => {
      console.log('🚀 ~ GoLive ~ create-stream data:', data?.golive);

      if (
        data?.golive?.statusCode &&
        data?.golive?.statusCode !== 200 &&
        data?.golive?.statusCode !== 201
      ) {
        setLoading(false);
        setActiveButton('');
        toast.error(data?.golive?.message || 'Failed to start live stream', { duration: 3000 });
        return;
      }

      if (data?.golive?.channelName) {
        setLoading(false);
        dispatch(setChannelName(data?.golive?.channelName));
        dispatch(setStreamToken(data?.golive?.streamToken));
        dispatch(setStreamCreatedBy(data?.golive?.createdBy));
        dispatch(setStreamId(data?.golive?._id));
        if (data?.golive?.streamType === 'sell') {
          navigation.navigate('GoLiveCountDown', { sellLive: true, menuID: menuID });
        } else {
          navigation.navigate('GoLiveCountDown', { sellLive: false, menuID: menuID });
        }
      } else {
        console.log('setUpError');
        setLoading(false);
        toast.error('Failed to set up live stream', { duration: 3000 });
      }
    };

    socketService.on('create-stream', onCreateStream);
    return () => {
      socketService.removeListener('create-stream', onCreateStream);
    };
  }, [dispatch, menuID, navigation]);

  const getAllLinkedSTore = async () => {
    try {
      const result = await linkedBusinessesQuery.refetch();
      const linkedStore = result.data?.data ?? [];
      if (linkedStore.length) {
        navigation.navigate('LinkStore', {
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

      toast.error('Error', {
        description: errorMessage,
        position: 'bottom-center',
        duration: 3000,
      });
    }
  };

  const CreatGoLive = async () => {
    if (activeButton === '') {
      toast.error('Please select type of live casual or sell', { duration: 3000 });
      return;
    }
    setLoading(true);
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [{ mediaType: 'image/jpeg', mediaId: imageUri }],
      userId: user?._id,
      streamType: 'casual',
    };
    socketService.emit('create-stream', data);
  };

  const cameraToggle = () => {
    setRotateCamera(prevDevice => (prevDevice === 'back' ? 'front' : 'back'));
  };

  if (device == null) return <Text className="text-white">Loading...</Text>;
  if (!cameraPermission.hasPermission)
    return (
      <View className="flex-1 bg-black justify-center items-center flex-row">
        <Text className="text-white text-[20px]">Camera permission is required</Text>
      </View>
    );

  const CreatSellLive = async () => {
    setLoading(true);
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [{ mediaType: 'image/jpeg', mediaId: imageUri }],
      streamType: 'sell',
      linkedShop: menuID,
      menu: menuId,
      userId: user?._id,
    };
    socketService.emit('create-stream', data);
  };

  return (
    <View className="flex-1 bg-black">
      <View className="py-8 px-5 flex-1">
        <View className="flex-row items-center justify-between">
          {/* <Entypo name="cross" color="#fff" size={30} onPress={() => navigation.goBack()} /> */}
          <Icons.CrossIcon color="#fff" onPress={() => navigation.goBack()} />
          <AntDesign name="sync" size={22} color="#fff" onPress={cameraToggle} />
        </View>
        <View className="items-center w-full">
          <View className="h-[65%] w-[70%] mt-16 overflow-hidden rounded-xl">
            <Image
              className="h-full w-full rounded-md"
              resizeMode="stretch"
              source={{ uri: imageUri }}
            />
            {/* <Camera className="h-full w-full rounded-md" device={device} isActive={true} /> */}
          </View>
          <TouchableOpacity className="border border-gray-400 w-full mt-4 py-3 rounded-2xl items-center">
            <Text className="text-gray-500">{liveTextValue}</Text>
          </TouchableOpacity>
        </View>
        <View className="items-center justify-end flex-1 mb-5">
          {!sellLive ? (
            <TouchableOpacity
              onPress={CreatGoLive}
              disabled={loading}
              className="bg-white h-[56px] rounded-full flex-row w-[306px] items-center justify-center"
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <>
                  <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
                  <Text className="text-[26.26px] text-black">Go Live</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={CreatSellLive}
              disabled={loading}
              className="bg-white h-[56px] flex-row rounded-full w-[306px] items-center justify-center"
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <>
                  <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
                  <Text className="text-[26.26px] text-black ml-[4px]">Sell Live</Text>
                </>
              )}
            </TouchableOpacity>
          )}
          <View className="flex-row items-center gap-4 mt-1">
            <TouchableOpacity
              onPress={() => {
                setActiveButton('Casual');
              }}
            >
              <Text className={`text-[#383838] ${activeButton === 'Casual' && 'text-white'}`}>
                Casual
              </Text>
            </TouchableOpacity>
            <View className="h-[15px] w-[2px] bg-white" />
            <TouchableOpacity
              onPress={() => {
                // setIsVisibleSellLiveModal(true);
                setCreatorModal(true);
                setActiveButton('Sell');
              }}
            >
              <Text className={`text-[#383838] ${activeButton === 'Sell' && 'text-white'}`}>
                Sell
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
          getAllLinkedSTore();
        }}
        onpress2={() => setCreatorModal(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    margin: 0,
  },
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  contentContainer: {
    backgroundColor: 'white',
    padding: 20,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
  centeredTextContainer: {
    flex: 1, // Take up all available space
    justifyContent: 'center', // Center vertically in the container
    alignItems: 'center', // Center horizontally in the container
  },
  noUsersText: {
    fontSize: 16, // Adjust size as needed
    color: '#494949', // Adjust color as needed
    textAlign: 'center', // Ensure text is centered if it wraps to a new line
  },
});

export default GoLive;
