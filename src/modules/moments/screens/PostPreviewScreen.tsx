import {
  ImageBackground,
  Pressable,
  View,
  Image,
  Text,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Input from '../../../components/Input';
import mime from 'mime';
import RNFetchBlob from 'react-native-blob-util';
import { Video as VideCompressor } from 'react-native-compressor';
import * as RNFS from '@dr.pogodin/react-native-fs';
// import { FFmpegKit, FFprobeKit } from 'ffmpeg-kit-react-native';

import PostPreviewSideActionBar from '../components/PostPreviewSideActionBar';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addMoment, resetState } from '../../../store/moments/momentsSlice';
import { PostScreenParams } from '../../../types/MomentsTypes';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { TEXT_POST_COLOR } from '../constants';
import Toast from 'react-native-toast-message';
import Video from 'react-native-video';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import PostVisiblityBottom from '../../feed/components/PostVisiblityBottom';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import BottomSheet from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheet/BottomSheet';
import SelectUserBotttom from '../../feed/components/SelectUserBotttom';
import { uploadFile } from '../../../services/Upload';
import {
  addPost,
  completeProgress,
  updateProgress,
  updateProgressByScale,
} from '../../../store/postProgress/progressSlice';
import { generateUniqueId, mapProgress } from '../../../utils/helpers';
import { createThumbnail } from 'react-native-create-thumbnail';
import { tokensSelector } from '../../../store/auth/userSelectors';
import useFileUpload, { OnProgressData } from 'react-native-use-file-upload';
import { progressSelector } from '../../../store/postProgress/progressSelector';
import { UploadItemI } from '../types';
import { SelectUserBottomModal } from '../../feed/components/SelectUserBottomModal';

// let recording = new Audio.Recording();
// let recording : Audio.Recording;
const audioRecorderPlayer = new AudioRecorderPlayer();

const KeyboardAvoid = ({ children }: any) =>
  Platform.OS === 'ios' ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  ) : (
    <View className="flex-1">{children}</View>
  );

const PostPreviewScreen = ({ route }: { route?: { params: PostScreenParams } }) => {
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  // const [paused, setPaused] = useState(true);
  const [recordedUri, setRecordedUri] = useState<string | null | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [visibility, setVisiblity] = useState('Everyone');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const { token } = useSelector(tokensSelector);
  const snapPoints = useMemo(() => ['25%'], []);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const selectUserSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

  const postsProgresses = useSelector(progressSelector);
  const { mutateAsync } = useMutation(Api.createPost);

  const {
    // dispatch: dispatchNavigation,
    // goBack,
    reset,
  } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const { bottom } = useSafeAreaInsets();

  const { postType, text } = route ? route.params : { postType: 'PHOTO', text: '' };

  const isFocused = useIsFocused();
  const dispatch = useDispatch();

  const { caption: postCaption } = useSelector(postMomentsParamsSelector);
  const moments = useSelector(allMomentsSelector);

  const { startUpload, abortUpload } = useFileUpload<UploadItemI>({
    url: `${Api.baseUrl}post/upload`,
    field: 'media',
    // Below options are optional
    method: 'POST',
    onProgress,
  });

  function onProgress({ item, event }: OnProgressData<UploadItemI>) {
    const progress = event?.loaded ? Math.round((event.loaded / event.total) * 100) : 0;
    console.log('🚀 ~ onProgress ~ item:', item);
    console.log('🚀 ~ onProgress ~ progress:', progress);

    dispatch(
      updateProgressByScale({
        id: item?.progressId,
        progress: progress,
        length: item?.totalItems,
      })
    );
    // updateItem({
    //   item,
    //   keysAndValues: [{ key: 'progress', value: progress }],
    // });
  }

  console.log('🚀 ~ moments:', moments[0]?.type);
  // console.log('🚀 ~ PostPreviewScreen ~ moments:', moments);

  // console.log('🚀 ~ PostPreviewScreen ~ postType:', moments[0]?.type);
  // console.log('🚀 ~ PostPreviewScreen ~ postType:', moments[0]?.localUri);

  // useEffect(() => {
  //  setTimeout(() => {
  //    setPaused(false)
  //  }, 1500);
  // },[])

  const openSelectUserSheet = () => {
    selectUserSheetRef.current?.snapToIndex(0);
  };

  const closeSelectUserSheet = () => {
    selectUserSheetRef.current?.close();
  };

  const openPostSheet = () => {
    postOptSheetRef.current?.snapToIndex(0);
  };

  const closePostSheet = () => {
    postOptSheetRef.current?.close();
  };

  // const addAudioToVideo = async (videoPath: string, audioPath: string) => {

  //   try {
  //     // setProcessing(true);

  //     if (!videoPath.includes('private')) {
  //       videoPath = videoPath.replace('/var', '/private/var');
  //     }
  //     videoPath = videoPath.replace('file://', '');

  //     if (!audioPath.includes('private')) {
  //       audioPath = audioPath.replace('/var', '/private/var');
  //     }
  //     audioPath = audioPath.replace('file://', '');

  //     console.log("🚀 ~ addAudioToVideo ~ audioPath:", audioPath)
  //     console.log("🚀 ~ addAudioToVideo ~ videoPath:", videoPath)

  //     // Get duration of video and audio
  //     const videoSession = await FFprobeKit.getMediaInformation(videoPath);
  //     const videoDuration = await videoSession.getDuration();
  //     console.log("🚀 ~ addAudioToVideo ~ videoDuration:", videoDuration)

  //     const audioInfo = await FFprobeKit.getMediaInformation(audioPath);
  //     const audioDuration = await audioInfo.getDuration();
  //     console.log("🚀 ~ addAudioToVideo ~ audioDuration:", audioDuration)

  //     // If audio duration is less than video duration, repeat audio
  //     let command = `-i ${videoPath} -i ${audioPath} `;
  //     if (audioDuration < videoDuration) {
  //       const repeatCount = Math.ceil(videoDuration / audioDuration);
  //       command += `-filter_complex "`;
  //       for (let i = 0; i < repeatCount; i++) {
  //         command += `[1:a]adelay=${i * audioDuration}|${i * audioDuration}[a${i}];`;
  //       }
  //       command += ` [0:a] [a0]`;
  //       for (let i = 1; i < repeatCount; i++) {
  //         command += ` [a${i}]`;
  //       }
  //       command += ` concat=n=${repeatCount}:v=0:a=1 [a]" `;
  //     }

  //     // Output file path
  //     const outputPath = Platform.OS === 'ios'
  //     ? `${RNFS.LibraryDirectoryPath}/${videoPath?.split('/')?.pop()}`
  //     : '/storage/emulated/0/Download/';

  //     // Execute ffmpeg command
  //     const result = await FFmpegKit.execute(command + `-c:v copy -c:a aac ${outputPath}`);

  //     console.log('🚀 ~ addAudioToVideo ~ result:', result);

  //     if (result?.rc === 0) {
  //       Alert.alert('Success', 'Audio added to video successfully!');
  //     } else {
  //       Alert.alert('Error', 'Failed to add audio to video.');
  //     }
  //   } catch (error) {
  //     console.error('Error adding audio to video:', error);
  //     Alert.alert('Error', 'Failed to add audio to video.');
  //   }
  // };

  const createPost = (filesData: any) => {
    console.log('🚀 ~ createPost ~ filesData:', filesData);
    if (filesData?.status === 400) {
      Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }
    if (filesData?.status !== 200) {
      Alert.alert('Error', 'Something went wrong.');
      dispatch(completeProgress({ id: filesData?.id }));
      throw new Error('Post create error:' + filesData?.resData?.message);
      return;
    }
    console.log('🚀 ~ postData68 ~ filesData:', filesData?.resData.data?.data);

    const reqObj: any = {
      visibility: 'Public',
      hexCode: TEXT_POST_COLOR,
    };
    if (postCaption) reqObj['subText'] = postCaption;
    if (caption) reqObj['text'] = caption;
    if (selectedUsers && selectedUsers.length > 0) {
      reqObj['receiver'] = selectedUsers[0]._id;
      reqObj['visibility'] = 'Private';
    }
    reqObj['media'] = filesData?.resData.data?.data?.media;
    const videothumbnail = filesData?.resData.data?.data?.thumbnail;
    if (videothumbnail) reqObj['thumbnail'] = videothumbnail;

    if (filesData?.resData.data?.data?.audio)
      reqObj['audio'] = filesData?.resData.data?.data?.audio;

    console.log('🚀 ~ postData ~ reqObj:', reqObj);

    mutateAsync(reqObj, {
      onSuccess: data => {
        console.log('🚀 ~ postData70 ~ data:', data?.data?.post);
        dispatch(completeProgress({ id: filesData?.id }));

        // if (data.status !== 200) {
        //   setIsLoading(false);
        //   alert(data?.resData?.message ?? 'Something went wrong');
        //   return;
        // }
      },
      onError: (err: any) => {
        const errorMessageObject = JSON.parse(err?.message);
        const errorMessage = errorMessageObject?.message;
        Alert.alert('Error', errorMessage);
        console.log(err, 'lklklk');
      },
    });
  };
  const makePost = async () => {
    try {
      // const audio = recordedUri?.replace('file:////', 'file:///');

      // const audioUri =

      // if (!localPath.includes('private')) {
      //   localPath = localPath.replace('/var', '/private/var');
      // }
      // localPath = localPath.replace('file://', '');

      // if(audio)addAudioToVideo(moments[0]?.localUri, audio);

      // dispatch(
      //   addMoment({
      //     base64: '',
      //     type: 'VIDEO',
      //     localUri: video.path || '',
      //     size: 10,
      //   })
      // );

      // return;
      if (isLoading) return;
      setIsLoading(true);

      // let formdata = new FormData();
      const mediaUri = moments[0]?.localUri;

      let imageObject, videoObject, thumbnailObject;

      const id = generateUniqueId();

      let isVideo: any = false;

      if (mediaUri) {
        console.log('🚀 ~ mediaUri:', mediaUri);
        isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');

        if (isVideo) {
          const result = await VideCompressor.compress(
            mediaUri,
            { compressionMethod: 'auto' },
            cProgress => {
              // console.log('Compression Progress: ', progress);
              const progressPercentage = cProgress * 100;
              console.log('🚀 ~ makePost ~ progressPercentage:', progressPercentage);
              // const progressPercentage = mapProgress(cProgress * 100);

              // let progressPercentage = parseInt(progress);
              // progressPercentage = progressPercentage - progressPercentage / 2;
              // dispatch(updateProgress({ id, progress: progressPercentage }));
            }
          );

          let newVideoUri = result;
          console.log('🚀 ~ newVideoUri:', newVideoUri);

          if (Platform.OS === 'android') {
            videoObject = {
              name: newVideoUri?.split('/')?.pop(),
              // height: 1920,
              // width: 1080,
              type: mime.getType(newVideoUri),
              uri: newVideoUri,
            };
          } else {
            let localPath = newVideoUri;
            console.log('🚀 ~ localPath:', localPath);
            if (!localPath.includes('private')) {
              localPath = localPath.replace('/var', '/private/var');
            }
            localPath = localPath.replace('file://', '');

            videoObject = {
              name: newVideoUri?.split('/')?.pop(),
              // height: 1920,
              // width: 1080,
              type: mime.getType(newVideoUri),
              uri: localPath,
            };
          }

          const thumbnailResult = await createThumbnail({
            url: result,
            timeStamp: 1000,
          });
          console.log('🚀 ~ thumbnailResult.path:', thumbnailResult?.path);

          thumbnailObject = {
            name: thumbnailResult.path?.split('/')?.pop(),
            // height: 1920,
            // width: 1080,
            type: mime.getType(thumbnailResult.path) || 'image/jpeg',
            uri: thumbnailResult.path,
          };
        } else {
          // const imgRes = await ImageCompresor.compress(mediaUri, {
          //   progressDivider: 10,
          //   downloadProgress: progress => {
          //     console.log('downloadProgress: ', progress);
          //   },
          // });

          if (Platform.OS === 'android') {
            const imageUri = 'file://' + mediaUri;

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(imageUri),
              uri: imageUri,
            };
          } else {
            let localPath = mediaUri;
            if (!localPath.includes('private')) {
              localPath = localPath.replace('/var', '/private/var');
            }

            imageObject = {
              name: mediaUri.split('/').pop(),
              type: mime.getType(mediaUri),
              uri: localPath.replace('file://', ''),
            };
          }
        }
      }

      const audioUri = recordedUri?.replace('file:////', 'file:///');
      // const audioUri = recordedUri;
      console.log('🚀 ~ makePost ~ thumbnailObject:', thumbnailObject);
      console.log('🚀 ~ makePost ~ audioUri:', audioUri);

      const media: any = imageObject?.uri ? imageObject : videoObject;
      console.log('🚀 ~ makePost ~ media:', media);

      // if(isVideo){

      // }

      // if (media) formdata.append('media', media);

      // const uploadData = [
      //   {
      //     name: 'media',
      //     filename: media?.name,
      //     type: media?.type,
      //     data: RNFetchBlob.wrap(media?.uri),
      //   },
      // ];

      const uploadData = [
        {
          name: 'media',
          filename: media?.name,
          type: media?.type,
          data: media?.uri,
          id,
        },
      ];

      if (audioUri) {
        uploadData.push({
          name: 'audio',
          filename: audioUri?.split('/').pop(),
          type: 'audio/mp4',
          data: audioUri,
          id,
        });
      }

      if (thumbnailObject?.uri) {
        uploadData.push({
          name: 'thumbnail',
          filename: thumbnailObject.name,
          type: thumbnailObject.type,
          data: thumbnailObject.uri,
          id,
        });
      }

      dispatch(
        addPost({
          thumbnail: thumbnailObject?.uri
            ? thumbnailObject?.uri
            : (Platform.OS === 'ios' ? '' : 'file://') + mediaUri,
          id,
          isCompleted: false,
          progress: 0,
        })
      );

      setIsLoading(false);
      const tabName: any = 'BottomTabs';
      reset({
        index: 0,
        routes: [{ name: tabName }],
      });

      const promises = uploadData.map((item, index) =>
        startUpload(
          {
            name: item.filename,
            type: item.type,
            uri: item.data,
            field: item.name,
            progressId: item.id,
            totalItems: uploadData.length,
            itemIndex: index,
          },
          // @ts-ignore
          item.name
        )
      );
      // Use Promise.all instead if you want to throw an error from a timeout or error.
      // As of October 2022 you have to polyfill allSettled in React Native.
      const result = await Promise.allSettled(promises);

      console.log('🚀 ~ makePost ~ result:', result);
      const convertedObject = {};
      let inappropriateContent = false;
      let mainReqStatus = 'fulfilled';

      let progressId = id;

      result.forEach((item: any) => {
        if (item?.status !== 'fulfilled') return (mainReqStatus = item?.status);
        const fieldName = item.value?.item?.field;
        progressId = item.value?.item?.progressId;

        let responseBody = JSON.parse(item?.value?.responseBody);

        if (responseBody?.statusCode === 400) inappropriateContent = true;
        if (responseBody?.statusCode !== 200) return;

        let uploadedMediaItem = responseBody?.data?.data[fieldName];
        // if (fieldName !== 'media') uploadedMediaItem = uploadedMediaItem[0];

        //@ts-ignore
        convertedObject[fieldName] = uploadedMediaItem;
      });
      console.log('🚀 ~ makePost ~ convertedObject:', convertedObject);

      createPost({
        status: inappropriateContent
          ? 400
          : Object.values(convertedObject)?.length && mainReqStatus === 'fulfilled'
          ? 200
          : 404,
        resData: { data: { data: { ...convertedObject } }, message: 'Something went wrong' },
        id: progressId,
      });
    } catch (error) {
      console.log('🚀 ~ makePost ~ error:', error);
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    const result = await audioRecorderPlayer.startRecorder();
    audioRecorderPlayer.addRecordBackListener(e => {
      console.log('recording', e);
      return;
    });
    setIsRecording(true);
    console.log('start recording', result);
  };

  const stopRecording = async () => {
    const result = await audioRecorderPlayer.stopRecorder();
    audioRecorderPlayer.removeRecordBackListener();
    setRecordedUri(result);
    setIsRecording(false);
    console.log('stop recording', result);
  };

  const handleAudioPress = () => {
    if (!isRecording) {
      startRecording();
    } else {
      stopRecording();
    }
  };

  useEffect(() => {
    // recording = new Audio.Recording();
    return () => {
      // recording = new Audio.Recording();
      // recording.stopAndUnloadAsync();
      dispatch(resetState());
    };
  }, []);

  useEffect(() => {
    if (selectedUsers.length) {
      closePostSheet();
      setVisiblity('/To');
      closeSelectUserSheet();
    }
  }, [selectedUsers]);
  const source = useMemo(() => ({ uri: `file://${moments[0]?.localUri}` }), [moments[0]?.localUri]);
  return (
    <>
      <KeyboardAvoid>
        <View className="flex-1 justify-center ">
          <View style={{ flex: 1, width: '100%', zIndex: 0 }}>
            {isLoading && (
              <View className="w-full h-full justify-center items-center bg-[transparent] z-[99999] absolute">
                <ActivityIndicator size={'large'} color={'#FFF'} />
              </View>
            )}
            {isFocused ? (
              <View className="w-full h-full">
                {moments[0]?.type === 'VIDEO' ? (
                  <Video
                    repeat
                    paused={false}
                    // au
                    style={{ width: '100%', height: '100%' }}
                    resizeMode={'cover'}
                    // useNativeControls
                    source={source}
                  />
                ) : moments[0]?.type === 'PHOTO' ? (
                  <Image resizeMode="cover" className="flex-1 w-full" source={source} />
                ) : postType === 'Text' ? (
                  <>
                    <View
                      style={{ backgroundColor: TEXT_POST_COLOR }}
                      className={`w-full h-full justify-center items-center`}>
                      <Text
                        style={{
                          zIndex: 9999,
                          fontSize: 19,
                          color: 'black',
                          textAlign: 'center',
                        }}>
                        {text}
                      </Text>
                    </View>
                  </>
                ) : null}
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                  }}>
                  <View className="px-6">
                    <Header showBackIcon backIconColor="white" />
                  </View>
                  <View
                    className="w-full px-6 absolute bottom-0"
                    style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}>
                    <PostPreviewSideActionBar
                      isRecording={isRecording}
                      onPressAudio={handleAudioPress}
                    />
                    <Input
                      value={caption}
                      onChangeText={setCaption}
                      placeholder="Add caption"
                      placeholderTextColor={'white'}
                      customInputClass="flex-1 bg-black rounded-[15px] py-4"
                    />
                  </View>
                </View>
              </View>
            ) : null}
          </View>
          <View
            className="flex-row w-full px-6 bg-black"
            style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}>
            <View className="w-1/2 items-center flex-row">
              <Text className="text-[#999999]">To:</Text>
              <Text onPress={openPostSheet} className="text-white ml-3 justify-center">
                {selectedUsers?.length > 0 ? selectedUsers[0].userName : 'Everyone'}
              </Text>
              <MaterialIcons name="keyboard-arrow-down" color="white" size={16} />
            </View>
            <Pressable
              onPress={makePost}
              className="bg-white rounded-full py-2 w-1/2 items-center justify-center">
              <Text className="text-black">Post</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoid>
      <PostVisiblityBottom
        onPressTo={() => {
          // openSelectUserSheet();
          setIsShareUserListVisible(true);
          // setVisiblity('/To');
        }}
        visibility={visibility}
        setVisiblity={setVisiblity}
        sheetRef={postOptSheetRef}
        snapPoints={snapPoints}
      />
      <SelectUserBottomModal
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        isVisible={isShareUserListVisible}
        setIsVisible={setIsShareUserListVisible}
        modalOpen={false}
      />
      {/* <SelectUserBotttom
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        sheetRef={selectUserSheetRef}
      /> */}
    </>
  );
};

export default PostPreviewScreen;
