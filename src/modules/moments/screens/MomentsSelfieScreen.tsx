import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import Video from 'react-native-video';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  captionSelector,
  matchedUserSelector,
  postMomentsParamsSelector,
  selectedMomentSelector,
} from '../../../store/moments/momentsSelectors';
import Geolocation from 'react-native-geolocation-service';
import { Video as VideoCompressor, Image as ImageCompresor } from 'react-native-compressor';

import AddedMomentList from '../components/AddedMomentList';
import MomentCameraBottom from '../components/MomentCameraBottom';
import MomentCameraHeader from '../components/MomentCameraHeader';
import RecordButton from '../components/RecordButton';
import { useSelfieActions } from '../hooks/useSelfieActions';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { MatchedUserType } from '../../../types/MomentsTypes';
import { useEffect, useRef, useState } from 'react';
import { userSelector } from '../../../store/auth/userSelectors';
import mime from 'mime';
import Api from '../../../services/Api';
import { resetState } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import Toast from 'react-native-toast-message';
import { useMutation } from 'react-query';
import { GOOGLE_API_KEY } from '../../../utils/constants';

const KeyboardAvoid = ({ children }: any) =>
  Platform.OS === 'ios' ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  ) : (
    <View className="flex-1">{children}</View>
  );

const MomentsSelfieScreen = ({ route }: { route?: { params: MatchedUserType } }) => {
  const isFocused = useIsFocused();
  const [isLoading, setIsLoading] = useState(false);
  const caption = useSelector(captionSelector);
  const [cameraType, setCameraType] = useState<any>('back');
  const device = useCameraDevice(cameraType);
  const moments = useSelector(allMomentsSelector);
  const selectedMoment = useSelector(selectedMomentSelector);
  const postMomentsParams = useSelector(postMomentsParamsSelector);
  const user = useSelector(userSelector);
  const matchedUser = route?.params;
  const { goBack, navigate, reset } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const dispatch = useDispatch();
  const videoRef: any = useRef(null);
  const {
    sizes,
    cameraRef,
    mediaType,
    showCamera,
    isRecording,
    setMediaType,
    onDeleteMoment,
    onChangeCaption,
    onSelectedMoment,
    onPressRecordButton,
    elapsedTime,
  } = useSelfieActions(60, device);
  const { mutateAsync } = useMutation(Api.postMoments);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  useEffect(() => {
    setTimeout(() => {
      setCameraType('front');
    }, 200);
    if (!isFocused) {
      videoRef.current?.pauseAsync();
    }
    if (isFocused) {
      console.log('🚀 ~ 1useEffect ~ isFocused:', isFocused);
      dispatch(resetState());
    }

    if (isFocused && selectedMoment && selectedMoment.type === 'VIDEO')
      videoRef.current?.playAsync();
  }, [isFocused]);

  async function postData(url = '', data: FormData) {
    setIsLoading(true);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: data,
    });

    const resData = await response.json();

    return { resData, status: response.status };
  }

  const getMedia = async () => {
    const metMedia = postMomentsParams.moments;
    let imageObject: any, videoObject: any;

    const compressedMedia: any[] = [];

    if (metMedia.length) {
      metMedia.forEach(async (element, index) => {
        if (element.type === 'PHOTO') {
          const imgRes = await ImageCompresor.compress(element.file, {
            progressDivider: 10,
            downloadProgress: progress => {
              console.log('downloadProgress: ', progress);
            },
          });

          const imageUri = 'file://' + imgRes;

          imageObject = {
            name: imgRes.split('/').pop(),
            type: mime.getType(imageUri),
            uri: imageUri,
          };
          compressedMedia.push(imageObject);
          if (metMedia.length - 1 === index) goToMomentsUpload();
        }

        if (element.type === 'VIDEO') {
          const result = await VideoCompressor.compress(
            element.file,
            { compressionMethod: 'auto' },
            progress => {
              console.log('Compression Progress: ', progress);
            }
          );

          const newVideoUri = 'file://' + result;

          videoObject = {
            name: result.split('/').pop(),
            // height: 1920,
            // width: 1080,
            type: mime.getType(newVideoUri),
            uri: newVideoUri,
          };
          compressedMedia.push(videoObject);
          if (metMedia.length - 1 === index) goToMomentsUpload();
        }
      });
    }
    // return compressedMedia;
  };

  const getLocation = async () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve(position.coords);
        },
        error => {
          console.error(error);
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });
  };

  const handleLocation = async (location: any) => {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${location.latitude},${location.longitude}&key=${GOOGLE_API_KEY}`;
    try {
      const response = await fetch(url);
      const json = await response.json();
      if (json.status === 'OK') {
        const result = json.results[0];
        const addressComponents = result.address_components;
        const countryComponent = addressComponents.find((component: any) =>
          component.types.includes('country')
        );
        const cityComponent = addressComponents.find(
          (component: any) =>
            component.types.includes('locality') ||
            component.types.includes('administrative_area_level_1')
        );

        return {
          country: countryComponent ? countryComponent.long_name : '',
          city: cityComponent ? cityComponent.long_name : '',
        };
      } else {
        console.error('Failed to reverse geocode location:', json.error_message);
        return { country: '', city: '' };
      }
    } catch (error) {
      console.error('Error during reverse geocoding:', error);
      return { country: '', city: '' };
    }
  };

  const compressAndUploadAssets = async (adrs: { country: string; city: string }, l: any) => {
    if (!matchedUser || !user?.user?._id) return setIsLoading(false);

    const assets = postMomentsParams.moments;

    const compressedAssets = []; // Array to store compressed assets

    // try {
    for (const element of assets) {
      if (element.type === 'VIDEO') {
        console.log("🚀 ~ MomentsSelfieScreen ~ 'VIDEO' Size:", element?.size);
        const newVideoUri = 'file://' + element.file;
        const videoObject = {
          name: element.file.split('/').pop(),
          height: 1920,
          width: 1080,
          type: mime.getType(newVideoUri),
          uri: newVideoUri,
        };

        compressedAssets.push(videoObject);
      } else if (element.type === 'PHOTO') {
        const imageUri = 'file://' + element.file;

        const imageObject = {
          name: element.file.split('/').pop(),
          type: mime.getType(imageUri),
          uri: imageUri,
        };
        compressedAssets.push(imageObject);
      }
    }

    console.log('🚀 ~ compressAndUploadAssets ~ compressedAssets:', compressedAssets);

    let formdata = new FormData();

    compressedAssets.forEach((e: any) => {
      formdata.append('media', e);
    });

    postData(Api.baseUrl + 'post/upload', formdata).then(filesData => {
      // const moodScale = 1;
      // mood: `${(moodScale < 0 ? 1 : moodScale).toString()}`,
      if (filesData?.status === 400) {
        Alert.alert('Error', 'Unable to upload, your met contains inappropriate content.');
        return;
      }
      if (filesData?.status !== 200) {
        Alert.alert('Error', 'Something went wrong.');
        return;
      }

      const reqobj: any = {
        post: {
          visibility: 'Public',
          media: filesData?.resData.data?.data?.media,
        },
        users: [{ user: user.user?._id }, { user: matchedUser?.user._id }],
        metBefore: matchedUser.metBefore,
        location: {
          country: adrs.city + adrs.country,
          address: adrs.city + adrs.country,
          coordinates: [l?.longitude, l?.latitude],
        },
      };

      if (postMomentsParams.caption) reqobj['post']['text'] = postMomentsParams.caption;

      mutateAsync(reqobj, {
        onSuccess: data => {
          console.log('🚀 ~ postData69 ~ data:', data?.data);
        },
        onError: (err: any) => {
          const errorMessageObject = JSON.parse(err?.message);
          const errorMessage = errorMessageObject?.message;
          Alert.alert('Error', errorMessage);
        },
      });
    });

    Toast.show({
      type: 'success',
      text1: 'Your moment will be uploaded.',
    });
    reset({
      index: 0,
      routes: [{ name: 'MomentsUpload', params: matchedUser }],
    });
    dispatch(resetState());
  };

  const goToMomentsUpload = async () => {
    if (isLoading) return;

    setIsLoading(true);

    if (!matchedUser || !user?.user?._id) return setIsLoading(false);
    const l = await getLocation();

    if (!l) {
      setIsLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Allow location to post quiz.',
      });
      return;
    }

    const adrs = await handleLocation(l);

    const metMedia = postMomentsParams.moments;

    if (metMedia.length) {
      compressAndUploadAssets(adrs, l);
      return;
    }

    return;
  };

  return (
    <KeyboardAvoid>
      <View
        className="flex-1 bg-black px-4"
        style={{ paddingBottom: sizes.bottom, paddingTop: 10 }}>
        <View
          style={{ marginTop: sizes.top }}
          className="overflow-hidden rounded-[40px]  mt-4 border-white border-2">
          <MomentCameraHeader
            goBack={goBack}
            matchedUserUsername={matchedUser?.user.userName || ''}
            selectedMomentId={selectedMoment?.id}
            onDeleteMoment={() => {
              selectedMoment && onDeleteMoment(selectedMoment);
            }}
          />
          {isLoading ? (
            <View
              style={{ zIndex: 9999 }}
              className=" absolute h-full w-full justify-center items-center z-[999999]">
              <ActivityIndicator color={colors.saffron} size={'large'} />
            </View>
          ) : null}
          <View style={{ height: sizes.cameraHeight - 25, zIndex: -1 }}>
            {isFocused && !selectedMoment && showCamera && (
              <View
                style={{
                  top: 0,
                  right: 0,
                  width: '100%',
                  height: '100%',
                }}>
                {device && (
                  <Camera
                    style={StyleSheet.absoluteFill}
                    ref={cameraRef}
                    device={device}
                    photo={true}
                    video={true}
                    audio={true}
                    isActive={isFocused && showCamera && !selectedMoment}
                  />
                )}
              </View>
            )}

            {selectedMoment &&
              (selectedMoment.type === 'PHOTO' ? (
                <Image
                  source={{ uri: `file://${selectedMoment.localUri}` }}
                  className="w-full h-full"
                />
              ) : (
                <Video
                  ref={videoRef}
                  repeat
                  paused={false}
                  className="w-full h-full"
                  resizeMode={'cover'}
                  source={{ uri: `file://${selectedMoment.localUri}` }}
                />
              ))}
            {/* {selectedMoment && isLoading ? (
            <View className="justify-center items-center z-[999999]">
              <ActivityIndicator color={colors.saffron} size={'large'} />
            </View>
          ) : null} */}
          </View>
          <AddedMomentList
            moments={moments}
            listHeight={sizes.cameraHeight}
            selectedMoment={selectedMoment}
          />
          {!selectedMoment?.id && (
            <RecordButton
              time={formatTime(elapsedTime)}
              postType={mediaType}
              isRecording={isRecording}
              onPressRecord={() => {
                if (moments.length < 4) return onPressRecordButton();

                Toast.show({
                  type: 'info',
                  text1: 'More than 4 media is not allowed.',
                });
              }}
            />
          )}
        </View>

        <MomentCameraBottom
          caption={caption}
          mediaType={mediaType}
          onPressQuiz={() => matchedUser && navigate('MomentsQuiz', { ...matchedUser })}
          onPressMediaType={setMediaType}
          selectedMoment={selectedMoment}
          onChangeCaption={onChangeCaption}
          onSelectedMoment={onSelectedMoment}
          onPressNext={() => goToMomentsUpload()}
          sectionHeight={sizes.cameraBottomComponentHeight}
          showNextBtn={moments?.length > 0}
        />
      </View>
    </KeyboardAvoid>
  );
};

export default MomentsSelfieScreen;
