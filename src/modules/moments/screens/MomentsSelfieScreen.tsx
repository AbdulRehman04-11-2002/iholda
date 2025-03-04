import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Camera, useCameraDevice, useCameraFormat } from 'react-native-vision-camera';
import Video, { ResizeMode } from 'react-native-video';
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
import { FFmpegKit, FFmpegKitConfig, ReturnCode } from 'ffmpeg-kit-react-native';
import { useEffect, useRef, useState } from 'react';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import mime from 'mime';
import Api from '../../../services/Api';
import { resetState, setSelectedMoment } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import Toast from 'react-native-toast-message';
import { useMutation } from 'react-query';
import { GOOGLE_API_KEY } from '../../../utils/constants';
import { generateUniqueId } from '../../../utils/helpers';
import {
  addPost,
  completeProgress,
  updateProgress,
  updateProgressByScale,
} from '../../../store/postProgress/progressSlice';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { locationPermission } from '../../../utils/permissions';
import { createThumbnail } from 'react-native-create-thumbnail';
import { UploadItemI } from '../types';
import useFileUpload, { OnProgressData } from 'react-native-use-file-upload';
import AddedMomentList from '../components/AddedMomentList';
import MomentCameraBottom from '../components/MomentCameraBottom';
import MomentCameraHeader from '../components/MomentCameraHeader';
import RecordButton from '../components/RecordButton';
import { useSelfieActions } from '../hooks/useSelfieActions';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { MatchedUserType } from '../../../types/MomentsTypes';
import { storage } from '../../../../App';
import Screen from '../../../components/Screen';
import { saveNewPost } from '../../../store/uiSlice';

type LocationAddress = {
  country: any;
  city: any;
};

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
  const { token } = useSelector(tokensSelector);
  const device = useCameraDevice('front');
  const moments = useSelector(allMomentsSelector);
  const selectedMoment = useSelector(selectedMomentSelector);
  const postMomentsParams = useSelector(postMomentsParamsSelector);
  const [headers, setHeaders] = useState<Headers>();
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

  const { startUpload, abortUpload } = useFileUpload<UploadItemI>({
    url: `${Api.baseUrl}post/upload`,
    field: 'media',
    method: 'POST',
    onProgress,
    headers,
  });

  function onProgress({ item, event }: OnProgressData<UploadItemI>) {
    const progress = event?.loaded ? Math.round((event.loaded / event.total) * 100) : 0;
    dispatch(
      updateProgressByScale({
        id: item?.progressId,
        progress: progress,
        length: item?.totalItems,
      })
    );
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  useEffect(() => {
    if (!isFocused) {
      videoRef.current?.pauseAsync();
    }
    if (isFocused) {
      dispatch(resetState());

      const result = storage.getString('tokensAndQueryId');

      const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));

      const headers = new Headers();
      headers.append('accessToken', accessToken);
      setHeaders(headers);
    }

    if (isFocused && selectedMoment && selectedMoment.type === 'VIDEO')
      videoRef.current?.playAsync();
  }, [isFocused]);

  const requestLocationPermission = async () => {
    await locationPermission();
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

  const handleCreateMet = async (filesData: any, adrs: LocationAddress, l: any) => {
    if (!matchedUser || !user?.user?._id) {
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    if (filesData?.status === 400) {
      Alert.alert('Error', 'Unable to upload, your met contains inappropriate content.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }
    if (filesData?.status !== 200) {
      Alert.alert('Error', 'Something went wrong.');
      dispatch(completeProgress({ id: filesData?.id }));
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
    const videothumbnail = filesData?.resData.data?.data?.thumbnail;
    if (videothumbnail) reqobj.post['thumbnail'] = videothumbnail;

    mutateAsync(reqobj, {
      onSuccess: data => {
        const responseData = data.data.met;
        const metUsers = responseData?.metUsers || [];

        const createdByUser = metUsers.find(user => user._id === responseData?.createdBy) || {};

        const formattedData = {
          _id: responseData?.post?._id,
          user: {
            _id: createdByUser?._id,
            userName: createdByUser?.userName,
            firstName: createdByUser?.firstName,
            lastName: createdByUser?.lastName || 'null',
            photo: createdByUser?.photo,
            location: {
              type: 'Point',
              coordinates: responseData?.location?.coordinates || [],
            },
            isDeleted: createdByUser?.isDeleted,
            deactivated: createdByUser?.deactivated,
          },
          text: responseData?.post?.text,
          subText: responseData?.post?.subText,
          media: responseData?.post?.media,
          mediaType: responseData?.post?.mediaType,
          audio: responseData?.post?.audio,
          thumbnail: responseData?.post?.thumbnail,
          visibility: responseData?.post?.visibility,
          hexCode: responseData?.post?.hexCode,
          sharedPost: responseData?.post?.sharedPost,
          sharedBy: responseData?.post?.sharedBy,
          shareCount: responseData?.post?.shareCount,
          bookMarkedUsers: responseData?.post?.bookMarkedUsers,
          bookmarkCount: responseData?.post?.bookmarkCount,
          comments: responseData?.post?.comments,
          commentedUsers: responseData?.post?.commentedUsers,
          downloadedBy: responseData?.post?.downloadedBy,
          taggedUsers: responseData?.post?.taggedUsers,
          userQuiz: responseData?.post?.userQuiz,
          met: responseData?.post?.met,
          metUsers: metUsers.map(user => ({
            _id: user?._id,
            userName: user?.userName,
            firstName: user?.firstName,
            lastName: user?.lastName || 'null',
            photo: user?.photo,
            metCount: user?.metCount,
            metPeopleCount: user?.metPeopleCount,
            isDeleted: user?.isDeleted,
            createdAt: user?.createdAt,
            deactivated: user?.deactivated,
          })),
          rating: responseData?.post?.rating,
          reportedUsers: responseData?.post?.reportedUsers,
          isUploaded: responseData?.post?.isUploaded,
          isDeleted: responseData?.post?.isDeleted,
          viewCount: responseData?.post?.viewCount,
          createdAt: responseData?.createdAt,
          updatedAt: responseData?.updatedAt,
          isLiked: false,
          isBookmarked: false,
          isCommented: false,
          compositeScore: null,
          likeCount: 0,
          commentCount: 0,
        };

        console.log('🚀 ~ postData70 ~ data:', JSON.stringify(formattedData, null, 2));

        dispatch(completeProgress({ id: filesData?.id }));
        dispatch(saveNewPost(formattedData));
      },
      onError: (err: any) => {
        const errorMessageObject = JSON.parse(err?.message);
        const errorMessage = errorMessageObject?.message;
        Alert.alert('Error', errorMessage);
        dispatch(completeProgress({ id: filesData?.id }));
      },
    });
  };

  async function getVideoThumbnail(arrayOfObjects: any[]) {
    for (const obj of arrayOfObjects) {
      if (obj.type?.includes('video')) {
        const thumbnailResult = await createThumbnail({
          url: obj.uri,
          timeStamp: 1000,
        });
        return thumbnailResult;
      }
    }
    return null;
  }

  const compressVideo = async (inputFile: string, outputFile: string): Promise<string | null> => {
    const ffmpegCommand = `-i ${inputFile} -c:v libx264 -crf 23 -preset fast -c:a aac -b:a 128k -movflags +faststart ${outputFile}`;
    console.log('Running FFmpeg command:', ffmpegCommand);
    return new Promise((resolve, reject) => {
      FFmpegKit.execute(ffmpegCommand).then(async session => {
        const returnCode = await session.getReturnCode();
        if (ReturnCode.isSuccess(returnCode)) {
          console.log('Compression successful:', outputFile);
          resolve(outputFile);
        } else if (ReturnCode.isCancel(returnCode)) {
          console.log('Compression cancelled');
          reject('Compression cancelled');
        } else {
          const error = await session.getFailStackTrace();
          console.log('Compression failed:', error);
          reject(error);
        }
      });
    });
  };

  const compressAndUploadAssets = async (adrs: { country: string; city: string }, l: any) => {
    if (!matchedUser || !user?.user?._id) return setIsLoading(false);

    const assets = Object.freeze(postMomentsParams.moments);
    const compressedAssets: any[] = [];

    const id = generateUniqueId();

    for (const element of assets) {
      if (element.type === 'VIDEO') {
        const outputPath =
          Platform.OS === 'ios' ? `${RNFS.LibraryDirectoryPath}/` : `/storage/emulated/0/Download/`;
        const randomId = generateUniqueId();
        const outputFilePath = `${outputPath}${randomId}${element.file?.split('/')?.pop()}`;

        try {
          console.log('Compressing video:', element.file);
          const compressedFilePath = await compressVideo(element.file, outputFilePath);
          if (compressedFilePath) {
            const videoObject = {
              name: compressedFilePath?.split('/')?.pop(),
              type: mime.getType(compressedFilePath),
              uri: compressedFilePath.startsWith('file://')
                ? compressedFilePath
                : 'file://' + compressedFilePath,
            };
            compressedAssets.push(videoObject);
          }
        } catch (error) {
          console.error('Error compressing video:', error);
          setIsLoading(false);
          return;
        }
      } else if (element.type === 'PHOTO') {
        let imageObject;

        if (Platform.OS === 'android') {
          const imageUri = 'file://' + element.file;
          imageObject = {
            name: element.file.split('/').pop(),
            type: mime.getType(imageUri),
            uri: imageUri,
          };
        } else {
          let localPath = element.file;
          if (!localPath.includes('private')) {
            localPath = localPath.replace('/var', '/private/var');
          }

          imageObject = {
            name: element.file.split('/').pop(),
            type: mime.getType(element.file),
            uri: localPath.replace('file://', ''),
          };
        }
        compressedAssets.push(imageObject);
      }
    }

    const uploadData: any[] = [];

    compressedAssets.forEach((e: any) => {
      uploadData.push({
        name: 'media',
        filename: e.name,
        data: e.uri,
        type: e.type,
        id,
      });
    });

    console.log('Compressed assets prepared for upload:', uploadData);

    const thumbnail = await getVideoThumbnail(compressedAssets);
    if (thumbnail) {
      uploadData.push({
        name: 'thumbnail',
        filename: thumbnail.path?.split('/')?.pop(),
        type: 'image/jpeg',
        data: thumbnail.path.startsWith('file://') ? thumbnail.path : 'file://' + thumbnail.path,
        id,
      });
    }

    dispatch(
      addPost({
        thumbnail: thumbnail?.path ? thumbnail.path : uploadData[0]?.data,
        id,
        isCompleted: false,
        progress: 0,
      })
    );
    setIsLoading(false);
    reset({
      index: 0,
      routes: [{ name: 'MomentsUpload', params: matchedUser }],
    });
    dispatch(resetState());

    const promises = uploadData.map((item, index) =>
      startUpload({
        name: item.filename,
        type: item.type,
        uri: item.data,
        field: item.name,
        progressId: item.id,
        totalItems: uploadData.length,
        itemIndex: index,
      })
    );
    // Use Promise.all instead if you want to throw an error from a timeout or error.
    // As of October 2022 you have to polyfill allSettled in React Native.
    const result = await Promise.allSettled(promises);

    console.log('Upload result:', result);

    const convertedObject: any = {};
    let inappropriateContent = false;
    let mainReqStatus = 'fulfilled';

    let progressId = id;

    result.forEach((item: any) => {
      if (item?.status !== 'fulfilled') {
        mainReqStatus = item?.status;
        return;
      }
      const fieldName = item.value?.item?.field;
      progressId = item.value?.item?.progressId;

      let responseBody = JSON.parse(item?.value?.responseBody);

      if (responseBody?.statusCode === 400) inappropriateContent = true;
      if (responseBody?.statusCode !== 200) return;

      let uploadedMediaItem = responseBody?.data?.data?.media;
      if (fieldName !== 'media') uploadedMediaItem = uploadedMediaItem[0];

      if (convertedObject.hasOwnProperty(fieldName)) {
        convertedObject[fieldName] = [...convertedObject[fieldName], ...uploadedMediaItem];
        return;
      }
      convertedObject[fieldName] = uploadedMediaItem;
    });

    console.log('Converted object for create met:', convertedObject);

    handleCreateMet(
      {
        status: inappropriateContent
          ? 400
          : Object.values(convertedObject)?.length && mainReqStatus === 'fulfilled'
          ? 200
          : 404,
        resData: { data: { data: { ...convertedObject } } },
        id: progressId,
      },
      adrs,
      l
    );
  };

  const goToMomentsUpload = async () => {
    if (isLoading) return;

    setIsLoading(true);

    if (!matchedUser || !user?.user?._id) return setIsLoading(false);
    Geolocation.getCurrentPosition(
      async position => {
        if (!position.coords) {
          setIsLoading(false);
          Toast.show({
            type: 'info',
            text1: 'Allow location to post met.',
          });
          requestLocationPermission();
          return;
        }

        const adrs = await handleLocation(position.coords);

        const metMedia = postMomentsParams.moments;

        if (metMedia.length) {
          compressAndUploadAssets(adrs, position.coords);
          return;
        }
      },
      error => {
        setIsLoading(false);
        Toast.show({
          type: 'info',
          text1: 'Allow location to post met.',
        });
        requestLocationPermission();
        return error;
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );

    return;
  };

  return (
    <Screen background="black">
      <KeyboardAvoid>
        <View className="flex-1 bg-black px-4" style={{ paddingBottom: sizes.bottom }}>
          <View
            // style={{ marginTop: sizes.top }}
            className="overflow-hidden rounded-[40px]  mt-4 border-white border-2">
            <MomentCameraHeader
              goBack={() => {
                if (selectedMoment) {
                  dispatch(setSelectedMoment(undefined));
                  return;
                }
                goBack();
              }}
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
                      style={
                        // isInitialized ? { width: '99.5%', height: '99.5%' } :
                        StyleSheet.absoluteFill
                      }
                      ref={cameraRef}
                      device={device}
                      photo={true}
                      video={true}
                      audio={true}
                      isActive={isFocused && showCamera && !selectedMoment}
                      // onInitialized={() => setIsCameraReady(true)}
                      orientation="portrait"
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
                    style={{ width: '100%', height: '100%' }}
                    resizeMode={ResizeMode.COVER}
                    source={{ uri: `file://${selectedMoment.localUri}` }}
                  />
                ))}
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
            onPressNextText={() => {
              if (!moments[0]) return;
              dispatch(setSelectedMoment(moments[0]));
            }}
            sectionHeight={sizes.cameraBottomComponentHeight}
            showNextBtn={moments?.length > 0}
          />
        </View>
      </KeyboardAvoid>
    </Screen>
  );
};

export default MomentsSelfieScreen;
