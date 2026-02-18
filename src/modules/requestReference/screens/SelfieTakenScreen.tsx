import {
  PermissionsAndroid,
  Platform,
  Text,
  TouchableOpacity,
  View,
  Image,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import Icons from '../../../components/Icons';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import BusinessCardModal from '../../settings/components/BusinessCardModal';
import { useSelector } from 'react-redux';
import { tokensSelector } from '../../../store/auth/userSelectors';
import mime from 'mime';
import { Image as ImageCompressor } from 'react-native-compressor';
import { useVerifySelfieMutation } from '../../../services/references/references.mutation';
import Screen from '../../../components/Screen';

const SelfieTakenScreen = ({ navigation }: any) => {
  const [cameraPermission, setCameraPermission] = useState<boolean>(false);
  const [selfieDone, setSelfieDone] = useState<boolean>(false);
  const [photo, setPhoto] = useState<any>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const verifySelfieMutation = useVerifySelfieMutation();
  const camera = useRef<Camera>(null);

  const devices = useCameraDevice('back');
  const device = devices;

  useEffect(() => {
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

  const takePhoto = async () => {
    if (device == null) return;

    try {
      const photo = await camera.current?.takePhoto();
      console.log('Photo taken:', photo);
      setPhoto(photo);
    } catch (error) {
      console.error('Failed to take photo:', error);
    }
  };

  const retryPhoto = () => {
    setPhoto(null);
  };

  const uploadPhoto = async () => {
    if (!photo) return;

    setIsUploading(true);
    try {
      // Compress the photo
      const compressedPhoto = await ImageCompressor.compress(photo.path, {
        compressionMethod: 'auto',
      });

      const formData = new FormData();
      const imageUri = 'file://' + compressedPhoto;
      formData.append('selfie', {
        name: compressedPhoto.split('/').pop(),
        type: mime.getType(imageUri),
        uri: imageUri,
      });

      await verifySelfieMutation.mutateAsync(formData as any);
      setSelfieDone(true);
    } catch (error) {
      console.error('Failed to upload photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  if (device == null) return <Screen statusBarStyle="dark-content"><Text>Loading...</Text></Screen>;
  if (!cameraPermission)
    return (
      <Screen statusBarStyle="dark-content"><View className="flex-1 bg-black justify-center items-center flex-row">
        <Text className="text-white text-2xl">Camera permission is required</Text>
      </View></Screen>
    );

  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-black py-6 px-1.5">
      <View className="flex-1 rounded-3xl border border-white">
        {!photo && (
          <TouchableOpacity className="p-6 z-10" onPress={() => navigation.goBack()}>
            <Icons.CrossIcon color="#fff" />
          </TouchableOpacity>
        )}
        {photo ? (
          <Image source={{ uri: `file://${photo.path}` }} className="rounded-3xl w-full h-full" />
        ) : (
          <Camera
            ref={camera}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={true}
            photo={true}
          />
        )}
      </View>
      {photo ? (
        <View className="mt-[8%] pb-6 flex-row justify-around items-center">
          <TouchableOpacity onPress={retryPhoto}>
            <Text className="text-xl text-white">Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-[#00D9F5] h-10 w-40 rounded-full flex-row justify-center items-center"
            onPress={uploadPhoto}
            disabled={isUploading}
          >
            {isUploading ? (
              <ActivityIndicator size="small" color="black" />
            ) : (
              <View className="flex-row items-center gap-2">
                <Text className="text-xl text-[#3E3E3E]">Upload</Text>
                <Image source={require('../../../../assets/images/upload-icon.png')} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View className="items-center mt-7">
          <TouchableOpacity onPress={takePhoto}>
            <View className="w-16 h-16 rounded-full border-2 p-0.5 border-white">
              <View className="w-full h-full bg-white rounded-full" />
            </View>
          </TouchableOpacity>
        </View>
      )}
      <BusinessCardModal
        onpress={() => navigation.navigate('CommunityVerification')}
        visible={selfieDone}
        onClose={() => setSelfieDone(false)}
        title="Notice!"
        desc="Your selfie has been uploaded successfully"
        btnText1="Close"
        isSingleBtn={true}
      />
    </View></Screen>
  );
};

export default SelfieTakenScreen;
