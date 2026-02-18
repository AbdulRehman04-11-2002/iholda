import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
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
// import { FFmpegKit, FFmpegKitConfig, ReturnCode } from 'ffmpeg-kit-react-native';
import { useEffect, useRef, useState } from 'react';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import mime from 'mime';
import { resetState, setSelectedMoment } from '../../../store/moments/momentsSlice';
import colors from '../../../theme/colors';
import { toast } from 'sonner-native';
import { GOOGLE_API_KEY } from '../../../utils/constants';
import { generateUniqueId } from '../../../utils/helpers';
import {
  addPost,
  completeProgress,
  updateProgress,
  updateProgressByScale,
} from '../../../store/postProgress/progressSlice';
import { locationPermission } from '../../../utils/permissions';
import { createThumbnail } from 'react-native-create-thumbnail';
import AddedMomentList from '../components/AddedMomentList';
import MomentCameraBottom from '../components/MomentCameraBottom';
import MomentCameraHeader from '../components/MomentCameraHeader';
import RecordButton from '../components/RecordButton';
import { useSelfieActions } from '../hooks/useSelfieActions';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { MatchedUserType } from '../../../types/MomentsTypes';
import { storage } from '../../../storage/storage';
import Screen from '../../../components/Screen';
import { saveNewPost } from '../../../store/uiSlice';
import { uploadFile } from '../../../services/client/Upload';
import { Video as VideoCompressor } from 'react-native-compressor';
import RNFetchBlob from 'react-native-blob-util';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { useCreateMetMutation } from '../../../services/moments/moments.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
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
  const { mutateAsync } = useCreateMetMutation();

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
      videoRef?.current?.playAsync();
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
    // Early validation
    if (!matchedUser || !user?.user?._id) {
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    // Error handling for inappropriate content
    if (filesData?.status === 400) {
      toast.error('Unable to upload', {
        description: 'Your met contains inappropriate content.',
      });
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    // General error handling
    if (filesData?.status !== 200) {
      toast.error('Something went wrong.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    // Update progress to 98% during API call preparation
    dispatch(updateProgress({ id: filesData?.id, progress: 98 }));

    // Helper function to get media data
    const getMedia = () => {
      // For video files
      if (filesData?.resData.data?.data?.video && filesData.resData.data.data.video.length > 0) {
        return filesData.resData.data.data.video.map(videoUrl => {
          return {
            mediaType: 'video/mp4',
            mediaId: videoUrl,
          };
        });
      }
      // For photo files
      else if (
        filesData?.resData.data?.data?.photo &&
        filesData.resData.data.data.photo.length > 0
      ) {
        return filesData.resData.data.data.photo.map(photoUrl => {
          return {
            mediaType: 'image/jpeg',
            mediaId: photoUrl,
          };
        });
      }
      // Fallback to thumbnail if available
      else if (
        filesData?.resData.data?.data?.thumbnail &&
        filesData.resData.data.data.thumbnail.length > 0
      ) {
        return filesData.resData.data.data.thumbnail.map(thumbnailUrl => {
          return {
            mediaType: 'image/jpeg',
            mediaId: thumbnailUrl,
          };
        });
      }
      // Return empty array if no media found
      return [];
    };

    const reqobj: any = {
      post: {
        visibility: 'Public',
        media: getMedia(),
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

    const videothumbnail = filesData?.resData.data?.data?.thumbnail?.[0];
    if (videothumbnail)
      reqobj.post['thumbnail'] = { mediaType: 'image/jpeg', mediaId: videothumbnail };

    // Update progress to 99% before API call
    dispatch(updateProgress({ id: filesData?.id, progress: 99 }));

    try {
      const response = await mutateAsync(reqobj);
      const responseData = response.data.met;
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

      // Finally complete progress after everything is done
      dispatch(completeProgress({ id: filesData?.id }));
      dispatch(saveNewPost(formattedData));
    } catch (err: any) {
      toast.error(getApiErrorMessage(err));
      dispatch(completeProgress({ id: filesData?.id }));
    }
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

  // const compressVideo = async (inputFile: string, outputFile: string): Promise<string | null> => {
  //   const ffmpegCommand = `-i ${inputFile} -c:v libx264 -crf 23 -preset fast -c:a aac -b:a 128k -movflags +faststart ${outputFile}`;
  //   console.log('Running FFmpeg command:', ffmpegCommand);
  //   return new Promise((resolve, reject) => {
  //     FFmpegKit.execute(ffmpegCommand).then(async session => {
  //       const returnCode = await session.getReturnCode();
  //       if (ReturnCode.isSuccess(returnCode)) {
  //         console.log('Compression successful:', outputFile);
  //         resolve(outputFile);
  //       } else if (ReturnCode.isCancel(returnCode)) {
  //         console.log('Compression cancelled');
  //         reject('Compression cancelled');
  //       } else {
  //         const error = await session.getFailStackTrace();
  //         console.log('Compression failed:', error);
  //         reject(error);
  //       }
  //     });
  //   });
  // };

  const compressAndUploadAssets = async (adrs: { country: string; city: string }, l: any) => {
    if (!matchedUser || !user?.user?._id) return setIsLoading(false);

    const assets = postMomentsParams.moments;
    if (!assets || assets.length === 0) return setIsLoading(false);

    const id = generateUniqueId();
    const media = assets[0]; // Assuming only one media for now
    const mediaUri = media.file;

    const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');
    let uploadData: any[] = [];

    dispatch(
      addPost({
        thumbnail: 'file://' + mediaUri,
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

    try {
      let resultUri = mediaUri;

      if (isVideo) {
        dispatch(updateProgress({ id, progress: 5 }));

        resultUri = await VideoCompressor.compress(
          mediaUri,
          { compressionMethod: 'auto' },
          progress => {
            const scaledProgress = Math.min(40, 5 + Math.round(progress * 35));
            dispatch(updateProgress({ id, progress: scaledProgress }));
          }
        );

        dispatch(updateProgress({ id, progress: 40 }));

        const thumbnail = await createThumbnail({
          url: resultUri,
          timeStamp: 1000,
        });

        dispatch(updateProgress({ id, progress: 45 }));

        // Process video path for iOS
        let processedVideoPath = resultUri;
        if (Platform.OS === 'ios') {
          if (resultUri.startsWith('file://')) {
            processedVideoPath = resultUri.replace('file://', '');
          }
          if (processedVideoPath.startsWith('/var/')) {
            processedVideoPath = processedVideoPath.replace('/var/', '/private/var/');
          }
        }

        // Validate paths before wrapping
        if (!processedVideoPath || processedVideoPath.trim() === '') {
          throw new Error('Invalid video path after processing');
        }

        const thumbnailPath = thumbnail.path || '';
        if (!thumbnailPath || thumbnailPath.trim() === '') {
          throw new Error('Invalid thumbnail path');
        }

        uploadData = [
          {
            name: 'media',
            filename: resultUri.split('/').pop(),
            type: mime.getType(resultUri),
            data: RNFetchBlob.wrap(processedVideoPath),
          },
          {
            name: 'thumbnail',
            filename: thumbnailPath.split('/').pop(),
            type: mime.getType(thumbnailPath) || 'image/jpeg',
            data: RNFetchBlob.wrap(thumbnailPath),
          },
        ];
      } else {
        // Process photo path
        let processedPhotoPath = mediaUri;
        if (Platform.OS === 'ios') {
          if (mediaUri.startsWith('file://')) {
            processedPhotoPath = mediaUri.replace('file://', '');
          }
          if (processedPhotoPath.startsWith('/var/')) {
            processedPhotoPath = processedPhotoPath.replace('/var/', '/private/var/');
          }
          
          // Verify file exists before proceeding
          try {
            const photoExists = await RNFS.exists(processedPhotoPath);
            if (!photoExists) {
              // Try alternative path
              const altPath = processedPhotoPath.replace('/private/var/', '/var/');
              const altExists = await RNFS.exists(altPath);
              if (altExists) {
                processedPhotoPath = altPath;
              } else {
                throw new Error('Met photo file not found');
              }
            }
          } catch (error) {
            console.error('Met photo file check error:', error);
            throw error;
          }
        } else {
          // Android - just remove file:// prefix if present
          processedPhotoPath = mediaUri.replace('file://', '');
        }

        // Validate path before wrapping
        if (!processedPhotoPath || processedPhotoPath.trim() === '') {
          throw new Error('Invalid photo path after processing');
        }

        uploadData = [
          {
            name: 'photo',
            filename: mediaUri.split('/').pop(),
            type: mime.getType(mediaUri) || 'image/jpeg',
            data: RNFetchBlob.wrap(processedPhotoPath),
          },
        ];
      }

      uploadFile(
        uploadData,
        (data, responseId) => {
          try {
            // Process the upload response before marking as complete
            if (data?.statusCode && data?.statusCode !== 200) {
              // Handle error response
              console.error('Upload failed with status:', data?.statusCode);
              dispatch(completeProgress({ id: responseId || id }));
              toast.error('Upload failed', { description: 'Server returned an error.' });
              return;
            }

            // Only update progress to 100 if we're sure handleCreateMet will be called
            dispatch(updateProgress({ id: responseId || id, progress: 95 }));

            // Now call handleCreateMet which will handle completion
            handleCreateMet(
              {
                status: data?.statusCode,
                resData: data,
                id: responseId || id,
              },
              adrs,
              l
            );
          } catch (error) {
            console.error('Error processing upload response:', error);
            dispatch(completeProgress({ id: responseId || id }));
            toast.error('Upload processing failed', {
              description: 'There was an error processing your upload.',
            });
          }
        },
        id,
        (progressId, uploadProgress) => {
          // Only update progress up to 90% during upload
          // This leaves room for the final processing
          const scaledProgress = isVideo
            ? Math.min(90, 45 + Math.round(uploadProgress * 45))
            : Math.min(90, Math.round(uploadProgress * 90));
          dispatch(updateProgress({ id: progressId, progress: scaledProgress }));
        },
        user?.accessToken
      );
    } catch (err) {
      console.error('Upload error:', err);
      dispatch(completeProgress({ id }));
      toast.error('Upload failed', { description: 'There was an error uploading your media.' });
    }
  };

  const goToMomentsUpload = async () => {
    if (isLoading) return;

    setIsLoading(true);

    if (!matchedUser || !user?.user?._id) return setIsLoading(false);
    Geolocation.getCurrentPosition(
      async position => {
        if (!position.coords) {
          setIsLoading(false);
          toast.info('Allow location to post met.');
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
        toast.info('Allow location to post met.');
        requestLocationPermission();
        return error;
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );

    return;
  };

  return (
    <Screen
      background="black"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <KeyboardAvoid>
        <View className="flex-1 bg-black px-4" style={{ paddingBottom: sizes.bottom }}>
          <View
            // style={{ marginTop: sizes.top }}
            className="overflow-hidden rounded-[40px]  mt-4 border-white border-2"
          >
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
                className=" absolute h-full w-full justify-center items-center z-[999999]"
              >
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
                  }}
                >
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

                  toast.info('More than 4 media is not allowed.');
                }}
              />
            )}
          </View>

          <MomentCameraBottom
            caption={caption}
            mediaType={mediaType}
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
