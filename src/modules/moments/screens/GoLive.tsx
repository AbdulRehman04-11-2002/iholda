import {
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  Pressable,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import SellLiveModal from '../components/SellLiveModal';
import Icons from '../../../components/Icons';
import CreatorErrorModal from '../components/CreatorErrorModal';
import { useDispatch } from 'react-redux';
import { setChannelName, setStreamCreatedBy, setStreamId, setStreamToken } from '../../../store/golive';
import Toast from 'react-native-toast-message';
import socketService from '../../../services/Socket';
import { useLinkedBusinessesQuery } from '../../../api/moments/moments.query';

const GoLive = ({ navigation, route }: any) => {
  console.log('🚀 ~ GoLive ~ route:', route.params);
  const { imageUri, liveTextValue, sellLive, menuID, menuId } = route.params;
  console.log('🚀 ~ GoLive ~ sellLive:', sellLive);
  console.log('🚀 ~ GoLive ~ imageUri:', imageUri);

  const [cameraPermission, setCameraPermission] = React.useState<boolean>(false);
  const [rotateCamera, setRotateCamera] = React.useState<'back' | 'front'>('back');
  console.log('🚀 ~ GoLive ~ rotateCamera:', rotateCamera);
  const [isVisibleSellLiveModal, setIsVisibleSellLiveModal] = React.useState<boolean>(false);
  const [creatorModal, setCreatorModal] = React.useState<boolean>(false);
  const [activeButton, setActiveButton] = useState('');

  const devices = useCameraDevice(rotateCamera);
  const device = devices;
  const dispatch = useDispatch();
  const linkedBusinessesQuery = useLinkedBusinessesQuery(false);
   useEffect(() => {
     socketService.on('create-stream', (data: any) => {
        console.log('🚀 ~ GoliveCameraStart ~ data:', data);
         //   dispatch(setChannelName(response?.data?.channelName));
      //   dispatch(setStreamToken(response?.data?.streamToken));
      //   dispatch(setStreamCreatedBy(response?.data?.createdBy));
      //   dispatch(setStreamId(response?.data?._id));
      console.log(data?.golive, 'Golivedata')
        if (data?.golive?.channelName) {
         
          dispatch(setChannelName(data?.golive?.channelName));
          dispatch(setStreamToken(data?.golive?.streamToken));
          dispatch(setStreamCreatedBy(data?.golive?.createdBy));
          dispatch(setStreamId(data?.golive?._id));
          if(data?.golive?.streamType === 'sell'){
            navigation.navigate('GoLiveCountDown', { sellLive: true, menuID });
          }
          else {
            navigation.navigate('GoLiveCountDown', { menuID });
          }
          
        }
        else{
          console.log('setUpError')
        }
      });
    }, []);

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
      
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: errorMessage,
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
      
    };

  const CreatGoLive = async () => {
     if(activeButton === ''){
          Toast.show({
            type: 'error',
            text1: 'Please select type of live casual or sell',
            visibilityTime: 3000,
          });
          return;
        }
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [{ mediaType: 'image/jpeg', mediaId: imageUri }],
    };

    socketService.emit('create-stream', data);
    
  };

  React.useEffect(() => {
    const requestCameraPermission = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA, {
          title: 'Camera Permission',
          message: 'This app needs access to your camera',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        });
        setCameraPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        const permission: any = await Camera.requestCameraPermission();
        setCameraPermission(permission === 'authorized');
      }
    };

    requestCameraPermission();
  }, []);

  const cameraToggle = () => {
    setRotateCamera(prevDevice => (prevDevice === 'back' ? 'front' : 'back'));
  };

  if (device == null) return <Text>Loading...</Text>;
  if (!cameraPermission)
    return (
      <View className="flex-1 bg-black justify-center items-center flex-row">
        <Text className="text-white text-[20px]">Camera permission is required</Text>
      </View>
    );

  const CreatSellLive = async () => {
    const data = {
      text: liveTextValue,
      visibility: 'Public',
      media: [{ mediaType: 'image/jpeg', mediaId: imageUri }],
      streamType: 'sell',
      linkedShop: menuID,
      menu: menuId,
    };
    console.log('🚀 ~ CreatSellLive ~ data:', data);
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
              className="bg-white h-[56px] rounded-full flex-row w-[306px] items-center justify-center">
              <View className="w-[12px] h-[12px] bg-[#FF0000] rounded-full mr-[4px]" />
              <Text className="text-[26.26px] text-black">Go Live</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                // navigate('GoLiveCountDown', { foodeItem })
                CreatSellLive();
              }}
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
              }}>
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
