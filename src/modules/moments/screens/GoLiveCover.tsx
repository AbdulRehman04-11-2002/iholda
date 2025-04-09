import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import FontAwesome6 from 'react-native-vector-icons/AntDesign';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { useDispatch } from 'react-redux';
import { resetState } from '../../../store/moments/momentsSlice';
import { TEXT_POST_COLOR } from '../constants';
import usePickImageAndUpload from '../../../hooks/usePickImage';

// Import Camera components conditionally
let Camera, useCameraDevice, useCameraPermission;
try {
  const VisionCamera = require('react-native-vision-camera');
  Camera = VisionCamera.Camera;
  useCameraDevice = VisionCamera.useCameraDevice;
  useCameraPermission = VisionCamera.useCameraPermission;
} catch (error) {
  console.log('Error importing react-native-vision-camera:', error);
}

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

const GoLiveCover = ({ route }) => {
  const navigation = useNavigation();
  const { liveTextValue, sellLive, menuID, menuId } = route?.params || {};
  const [cameraType, setCameraType] = useState('back');
  const [isActive, setIsActive] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [lastMedia, setLastMedia] = useState(null);
  const [postTxt, setPostTxt] = useState('');
  const [postType, setPostType] = useState('Photo');
  const [loading, setLoading] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const { bottom } = useSafeAreaInsets();
  const cameraRef = useRef(null);
  const { navigate } = useNavigation();
  const dispatch = useDispatch();
  
  // Camera hooks (only use if available)
  const cameraPermission = useCameraPermission ? useCameraPermission() : { hasPermission: false };
  const device = useCameraDevice ? useCameraDevice(cameraType) : null;
  
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();

  // Get the last photo from gallery for the thumbnail
  const getLastMediaFromGallery = async () => {
    if (!(await hasPermission())) {
      return;
    }
    try {
      const result = await CameraRoll.getPhotos({
        first: 1,
        assetType: 'Photos',
      });

      if (result.edges?.length > 0) {
        const lastPhotoUri = result?.edges[0]?.node?.image?.uri;
        setLastMedia(lastPhotoUri);
      }
    } catch (error) {
      console.error('Error retrieving the last media from gallery:', error);
    }
  };

  // Handle picked image navigation
  useEffect(() => {
    if (!pickedImage) return;
    navigate('GoLive', { imageUri: pickedImage?.uri, liveTextValue, sellLive, menuID, menuId });
  }, [pickedImage, navigate, liveTextValue, sellLive, menuID, menuId]);

  // Initialize component
  useEffect(() => {
    const setupComponent = async () => {
      try {
        // Request permissions
        if (cameraPermission && !cameraPermission.hasPermission) {
          await cameraPermission.requestPermission();
        }
        
        // Get gallery images
        await getLastMediaFromGallery();
        
        // Reset states
        dispatch(resetState());
      } catch (error) {
        console.error("Setup error:", error);
      }
    };
    
    setupComponent();
    
    return () => {
      // Cleanup
      setIsActive(false);
      dispatch(resetState());
    };
  }, [cameraPermission, dispatch]);

  // Handle camera initialization
  useEffect(() => {
    let timeout;
    
    // Only activate camera if device is available and we have permissions
    if (device && cameraPermission?.hasPermission) {
      // Delay camera activation
      timeout = setTimeout(() => {
        setIsActive(true);
      }, 500);
    }
    
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [device, cameraPermission?.hasPermission]);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'background') {
        setIsActive(false);
      } else if (nextAppState === 'active' && device && cameraPermission?.hasPermission) {
        // When returning to foreground, give a delay before activation
        setTimeout(() => {
          setIsActive(true);
        }, 500);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [device, cameraPermission?.hasPermission]);

  // Flip camera with safety checks
  const onFlipCameraPressed = useCallback(() => {
    // Turn off camera first
    setIsActive(false);
    setCameraReady(false);
    
    // Wait before changing camera type
    setTimeout(() => {
      setCameraType(prevType => (prevType === 'front' ? 'back' : 'front'));
    }, 300);
  }, []);

  // Take a photo function 
  const takePhoto = async () => {
    if (!cameraRef?.current || loading || !isActive || !cameraReady) {
      // If camera isn't ready, fallback to image picker
      if (!cameraReady) {
        pickImage('photo');
      }
      return;
    }
    
    try {
      setLoading(true);
      
      const photo = await cameraRef.current.takePhoto({
        flash: 'off',
        enableShutterSound: false
      });
      
      if (photo?.path) {
        // Process the captured photo
        const photoUri = `file://${photo.path}`;
        navigate('GoLive', { imageUri: photoUri, liveTextValue, sellLive, menuID, menuId });
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      // Fallback to image picker
      pickImage('photo');
    } finally {
      setLoading(false);
    }
  };

  // Error handler for camera
  const handleCameraError = useCallback((error) => {
    console.log("Camera error caught in handler:", error);
    setErrorCount(prev => prev + 1);
    
    // If multiple errors occur, disable camera and use fallback
    if (errorCount > 2) {
      setIsActive(false);
      setCameraReady(false);
      Alert.alert(
        "Camera Issue",
        "There's a problem with the camera. Please use the upload option instead.",
        [{ text: "OK" }]
      );
    } else {
      // Try to recover
      setIsActive(false);
      setTimeout(() => {
        setIsActive(true);
      }, 1000);
    }
  }, [errorCount]);

  // Camera ready handler
  const handleCameraInitialized = useCallback(() => {
    setCameraReady(true);
  }, []);

  return (
    <SafeAreaView style={StyleSheet.absoluteFill}>
      <View className="flex-1 justify-between bg-black">
        {Camera && device && isActive ? (
          <Camera
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isActive}
            photo={true}
            video={false}
            audio={false}
            onInitialized={handleCameraInitialized}
            onError={handleCameraError}
            enableZoomGesture={false}
            orientation="portrait"
          />
        ) : (
          <View className="items-center justify-center flex-1 mx-6" style={StyleSheet.absoluteFill}>
            {device && !isActive ? (
              <ActivityIndicator color={'#FF9134'} size={'large'} />
            ) : (
              <Text className="text-center text-white text-[16px]">
                {errorCount > 2 
                  ? "Camera not available. Please use upload instead." 
                  : "Initializing camera..."}
              </Text>
            )}
          </View>
        )}
        
        {loading && (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}>
            <ActivityIndicator color={'white'} />
            <Text className="text-white text-1 ml-2">Capturing</Text>
          </View>
        )}

        {pickingLoading && (
          <View
            className="absolute h-full w-full items-center justify-center flex-row"
            style={{ zIndex: 999999999999 }}>
            <ActivityIndicator color={'white'} />
          </View>
        )}
        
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
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text className={text({ type: 'm15', class: 'text-white mt-1.5' })}>Cancel</Text>
              </TouchableOpacity>

              <Pressable
                className="bg-white w-20 h-20 rounded-[40px] items-center justify-center"
                onPress={takePhoto}
                disabled={loading || !cameraReady}>
                <View
                  className={`bg-white border-[0px] w-16 rounded-[32px] h-16`}
                  style={{
                    opacity: loading || !cameraReady ? 0.5 : 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  {loading && <ActivityIndicator />}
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
    </SafeAreaView>
  );
};

export default GoLiveCover;