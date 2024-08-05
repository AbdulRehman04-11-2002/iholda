import {
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import Icons from '../../../components/Icons';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import BusinessCardModal from '../../settings/components/BusinessCardModal';

const SelfieTakenScreen = ({ navigation }: any) => {
  const [cameraPermission, setCameraPermission] = useState<boolean>(false);
  const [selfieDone, setSelfieDone] = useState<boolean>(false);
  const [isVisibleSellLiveModal, setIsVisibleSellLiveModal] = useState<boolean>(false);
  const [activeButton, setActiveButton] = useState('');
  const [photo, setPhoto] = useState<any>(null);
  const camera = useRef<Camera>(null);

  const devices = useCameraDevice('front');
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

  if (device == null) return <Text>Loading...</Text>;
  if (!cameraPermission)
    return (
      <View style={styles.centeredView}>
        <Text style={styles.permissionText}>Camera permission is required</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      <View style={styles.cameraWrapper}>
        {!photo && (
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <Icons.CrossIcon color="#fff" />
          </TouchableOpacity>
        )}
        {photo ? (
          <Image source={{ uri: `file://${photo.path}` }} style={StyleSheet.absoluteFill} />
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
      <View style={styles.captureButtonWrapper}>
        {photo ? (
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={retryPhoto}>
              <Text style={styles.actionButtonTextRetry}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => setSelfieDone(true)}>
              <Text style={styles.actionButtonText}>Upload</Text>
              <Image source={require('../../../../assets/images/upload-icon.png')} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={takePhoto}>
            <View style={styles.outerCircle}>
              <View style={styles.innerCircle} />
            </View>
          </TouchableOpacity>
        )}
      </View>
      <BusinessCardModal
        onpress={() =>
          navigation.navigate('CommunityVerification', {
            completed: true,
          })
        }
        // onpress2={() => navigation.navigate('LinkedBusinesses')}
        visible={selfieDone}
        onClose={() => setSelfieDone(false)}
        title="Notice!"
        desc="Your selfie has been uploaded successfully"
        btnText1="Close"
        isSingleBtn={true}
      />
    </View>
  );
};

export default SelfieTakenScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    paddingVertical: 37,
    paddingHorizontal: 6,
  },
  cameraWrapper: {
    height: '80%',
    borderRadius: 31,
    borderWidth: 1,
    borderColor: 'white',
    overflow: 'hidden',
  },
  closeButton: {
    padding: 24,
    zIndex: 1,
  },
  captureButtonWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  outerCircle: {
    width: 65,
    height: 65,
    borderRadius: 73,
    borderWidth: 2,
    padding: 1,
    borderColor: 'white',
  },
  innerCircle: {
    width: '100%',
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 100,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 60,
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: '#00D9F5',
    paddingHorizontal: 36,
    paddingVertical: 12,
    borderRadius: 100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  actionButtonTextRetry: {
    fontSize: 20,
    color: '#fff',
  },
  actionButtonText: {
    color: '#3E3E3E',
    fontSize: 23,
  },
  centeredView: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  permissionText: {
    color: 'white',
    fontSize: 20,
  },
});
