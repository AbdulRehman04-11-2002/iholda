import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { height, width } from '../../../utils/helpers';
import FontAwesome6 from 'react-native-vector-icons/AntDesign';

import MeetupAndJobButtons from '../../moments/components/MeetupAndJobButtons';
import PostCameraTabItem from '../../moments/components/PostCameraTabItem';
import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';
import usePickImageAndUpload from '../../../hooks/usePickImage';
import { useSelfieActions } from '../../moments/hooks/useSelfieActions';
import { useDispatch, useSelector } from 'react-redux';
import { allMomentsSelector } from '../../../store/moments/momentsSelectors';
import { addMoment, resetState } from '../../../store/moments/momentsSlice';
import { PostTypes } from '../../../types/MomentsTypes';
import { TEXT_POST_COLOR } from '../../moments/constants';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import Screen from '../../../components/Screen';

const AddReview = ({ route }: any) => {
  const [lastMedia, setLastMedia] = useState<string | null>(null);
  const [postTxt, setPostTxt] = useState('');
  const [postType, setPostType] = useState<PostTypes>('Video');
  const [loading, setloading] = useState(false);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');
  const { navigate } = useNavigation<NavigationProp<any>>();
  const { bottom } = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const device = useCameraDevice(cameraType);
  const moments = useSelector(allMomentsSelector);
  const { pickImage, pickedImage, pickingLoading } = usePickImageAndUpload();
  const { cameraRef, isRecording, setMediaType, elapsedTime, onPressRecordButton } =
    useSelfieActions(60, device);
  const dispatch = useDispatch();
  
  // Get productId and restaurantId from route params
  const productId = route?.params?.productId;
  const restaurantId = route?.params?.restaurantId;
  

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const cameraToggle = () => {
    setCameraType(value => (value === 'back' ? 'front' : 'back'));
  };

  async function getLastMediaFromGallery() {
    try {
      const photos = await CameraRoll.getPhotos({
        first: 1,
        assetType: 'All',
      });
      if (photos.edges.length > 0) {
        const lastMediaUri = photos.edges[0].node.image.uri;
        console.log('Last media URI:', lastMediaUri);
        setLastMedia(lastMediaUri);
      } else {
        console.log('No media found in the gallery.');
      }
    } catch (error) {
      console.error('Error retrieving media:', error);
    }
  }

  const handleProceed = () => {
    if (postType === 'Text' && !postTxt.length) return;
    setTimeout(() => {
      setloading(false);
      navigate('PostReview', {
        postType,
        text: postTxt,
        restaurantId: restaurantId,
        productId: productId,
      });
    }, 100);
  };

  useEffect(() => {
    console.log(moments.length);
    if (!moments.length) return;

    handleProceed();
  }, [moments]);

  useEffect(() => {
    console.log(pickedImage);
    if (!pickedImage) return;

    dispatch(
      addMoment({
        type:
          pickedImage.type === 'image' ? 'PHOTO' : pickedImage.type === 'video' ? 'VIDEO' : 'PHOTO',
        localUri: pickedImage.uri,
        base64: pickedImage?.base64 || '',
      })
    );

    handleProceed();
  }, [pickedImage]);

  useEffect(() => {
    dispatch(resetState());

    setMediaType('VIDEO');

    getLastMediaFromGallery();

    return () => {
      dispatch(resetState());
    };
  }, []);

  return (
    <Screen statusBarStyle="dark-content"><>
      <View className="flex-1 justify-between">
        {isFocused && device ? (
          <Camera
            device={device}
            isActive={isFocused}
            video={true}
            photo={true}
            onInitialized={() => console.log('Camera is ready!')}
            ref={cameraRef}
            audio={true}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View className="items-center justify-center flex-1 mx-6">
            <Text className="text-center text-white text-[16px]">
              Camera not available or permission not granted
            </Text>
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
          className={`flex-1 absolute z-50 justify-between px-6`}
          style={{ width: width, height: height, paddingBottom: bottom || 16 }}>
          <Header
            showBackIcon
            backIconColor="white"
            onPressRight={postType !== 'Text' ? cameraToggle : handleProceed}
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
            {!isRecording && (
              <View className="flex-row self-center" style={{ paddingLeft: 60 }}>
                <PostCameraTabItem
                  onPress={() => (setPostType('Photo'), setMediaType('PHOTO'))}
                  isActive={postType === 'Photo'}>
                  Photo
                </PostCameraTabItem>
                <PostCameraTabItem
                  onPress={() => (setPostType('Video'), setMediaType('VIDEO'))}
                  isActive={postType === 'Video'}>
                  Video
                </PostCameraTabItem>
                {/* <PostCameraTabItem isActive={postType === 'Text'} >
                
              </PostCameraTabItem> */}
              </View>
            )}
            {isRecording && (
              <Text className={text({ type: 'm18', class: 'text-white self-center' })}>
                {formatTime(elapsedTime)}
              </Text>
            )}
            <View className="flex-row justify-between items-center mt-9 mb-20">
              <TouchableOpacity className="items-center">
                <Text className={text({ type: 'm12', class: 'text-white mt-1.5' })}>
                  {'             '}
                </Text>
              </TouchableOpacity>
              <Pressable
                className="bg-white w-20 h-20 rounded-[40px] items-center justify-center"
                style={{
                  backgroundColor: isRecording ? 'transparent' : 'white',
                  borderWidth: 4,
                  borderColor: 'white',
                }}
                onPress={() => {
                  if (postType === 'Photo') setloading(true);
                  if (postType === 'Photo' || postType === 'Video')
                    onPressRecordButton(() => setloading(true));
                }}>
                {postType === 'Photo' && (
                  <View
                    className={`bg-white border-[0px] w-16 rounded-[32px] h-16`}
                    style={{
                      opacity: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    {loading && <ActivityIndicator />}
                  </View>
                )}
                {postType === 'Video' && (
                  <View
                    className={`${
                      isRecording
                        ? 'bg-red-600 rounded-[0px] h-7 w-7 border-none'
                        : 'bg-saffron w-full rounded-full h-full border-[3px] '
                    }`}
                    style={{
                      opacity: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    {loading && <ActivityIndicator />}
                  </View>
                )}
              </Pressable>
              <TouchableOpacity onPress={() => pickImage()} className="items-center">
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
            {/* <View className="mt-5">
              <MeetupAndJobButtons isAbsolute={false} flow="post" />
            </View> */}
          </View>
        </View>
      </View>
    </></Screen>
  );
};

export default AddReview;
