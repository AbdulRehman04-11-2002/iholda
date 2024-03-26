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

import PostPreviewSideActionBar from '../components/PostPreviewSideActionBar';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { resetState } from '../../../store/moments/momentsSlice';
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
import { handleUpload, uploadFile } from '../../../services/Upload';
import {
  addPost,
  completeProgress,
  updateProgress,
} from '../../../store/postProgress/progressSlice';
import { generateUniqueId } from '../../../utils/helpers';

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
  // const [paused, setPaused] = useState(true);
  const [recordedUri, setRecordedUri] = useState<string | null | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [visibility, setVisiblity] = useState('Everyone');
  const [selectedUsers, setSelectedUsers] = useState([]);

  const snapPoints = useMemo(() => ['25%'], []);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const selectUserSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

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
  console.log("🚀 ~ PostPreviewScreen ~ moments:", moments)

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

  async function postData(
    url = '',
    data: FormData,
    headers: any = { 'Content-Type': 'multipart/form-data' }
  ) {
    try {
      setIsLoading(true);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...headers,
        },
        body: data,
      });
      // console.log('~ 12postData ', await response.text());

      const resData = await response.json();

      return { resData, status: response.status };
    } catch (error) {
      setIsLoading(false);
      console.log('🚀 ~ postData ~ error:', error);
      return { status: 502 };
    }
  }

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
    if (caption) reqObj['subText'] = caption;
    if (postCaption) reqObj['text'] = postCaption;
    reqObj['media'] = filesData?.resData.data?.data?.media;

    if (filesData?.resData.data?.data?.audio)
      reqObj['audio'] = filesData?.resData.data?.data?.audio;

    console.log('🚀 ~ postData ~ reqObj:', reqObj);

    mutateAsync(reqObj, {
      onSuccess: data => {
        console.log('🚀 ~ postData69 ~ data:', data?.data?.post);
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
    if (isLoading) return;
    setIsLoading(true);

    // let formdata = new FormData();
    const mediaUri = moments[0]?.localUri;
    const mediaType = moments[0]?.type;

    let imageObject, videoObject;

    if (mediaUri) {
      if (mediaType === 'VIDEO') {
        // const result = await VideCompressor.compress(
        //   mediaUri,
        //   { compressionMethod: 'auto' },
        //   progress => {
        //     console.log('Compression Progress: ', progress);
        //   },
        // );

        let newVideoUri = mediaUri;
        // if (!newVideoUri.includes('file://')) newVideoUri = 'file://' + mediaUri;

        videoObject = {
          name: mediaUri.split('/').pop(),
          // height: 1920,
          // width: 1080,
          type: mime.getType(newVideoUri),
          uri: newVideoUri,
        };
      } else {
        // const imgRes = await ImageCompresor.compress(mediaUri, {
        //   progressDivider: 10,
        //   downloadProgress: progress => {
        //     console.log('downloadProgress: ', progress);
        //   },
        // });

        const imageUri = 'file://' + mediaUri;

        imageObject = {
          name: mediaUri.split('/').pop(),
          type: mime.getType(imageUri),
          uri: imageUri,
        };
      }
    }

    // const audioUri = recordedUri;
    if (recordedUri) {
      const audioUri = recordedUri?.replace('file:////', 'file:///');
      if (audioUri) {
        const audioObject = {
          name: audioUri.split('/').pop(),
          type: 'audio/mp4',
          uri: audioUri,
        };
        formdata.append('audio', audioObject);
      }
    console.log('🚀 ~ makePost ~ audioUri:', audioUri);
    if (audioUri) {
      const audioObject = {
        name: audioUri.split('/').pop(),
        type: 'audio/mp4',
        uri: audioUri,
      };
      // formdata.append('audio', audioObject);
    }

    const media: any = mediaType === 'PHOTO' ? imageObject : videoObject;
    console.log('🚀 ~ makePost ~ media:', media);

    // if (media) formdata.append('media', media);

    const id = generateUniqueId();

    dispatch(addPost({ thumbnail: media.uri, id, isCompleted: false, progress: 0 }));

    const options: any = {
      url: Api.baseUrl + 'post/upload',
      field: 'media',
      type: 'multipart',
      path: mediaUri.replace('file://', ''),
      method: 'POST',
      // maxRetries: 2, // set retry count (Android only). Default 2
      // Below are options only supported on Android
      notification: {
        enabled: true,
    const uploadData = [
      {
        name: 'media',
        filename: media?.name,
        type: media?.type,
        data: RNFetchBlob.wrap(media?.uri),
      },
    };

    //   console.log("🚀 ~ Upload.getFileInfo ~ options:", options)

    //   Upload.startUpload(options)
    //     .then(uploadId => {
    //       console.log('Upload started');
    //       Upload.addListener('progress', uploadId, data => {
    //         console.log(`Progress: ${data.progress}%`);
    //       });
    //       Upload.addListener('error', uploadId, data => {
    //         setIsLoading(false);
    //         console.log(`Error: `);
    //         console.log(data);
    //       });
    //       Upload.addListener('cancelled', uploadId, data => {
    //         setIsLoading(false);
    //         console.log(`Cancelled!`);
    //       });
    //       Upload.addListener('completed', uploadId, data => {
    //         // data includes responseCode: number and responseBody: Object
    //         setIsLoading(false);
    //         console.log('Completed!');
    //       });
    //     })
    //     .catch(err => {
    //       setIsLoading(false);
    //       console.log('Upload error!', err);
    //     });
    ];

    if (audioUri) {
      uploadData.push({
        name: 'audio',
        filename: audioUri.split('/').pop(),
        type: 'audio/mp4',
        data: RNFetchBlob.wrap(audioUri),
      });
    }

    uploadFile(
      uploadData,
      (d, rId) => {
        console.log('🚀 ~ makePost ~ d:', d, d?.data?.data);
        createPost({
          status: d?.statusCode,
          resData: d,
          id: rId,
        });
      },
      id,
      (postId, progress) => {
        dispatch(updateProgress({ id: postId, progress }));
      }
    );

    // return;
    postData(Api.baseUrl + 'post/upload', formdata).then(filesData => {
      if (filesData?.status === 400) {
        Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
        return;
      }
      if (filesData?.status !== 200) {
        Alert.alert('Error', 'Something went wrong.');
        return;
      }
      console.log('🚀 ~ postData68 ~ filesData:', filesData?.resData.data?.data);

    // postData(Api.baseUrl + 'post/upload', formdata).then(filesData => {
    //   if (filesData?.status === 400) {
    //     Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
    //     return;
    //   }
    //   if (filesData?.status !== 200) {
    //     Alert.alert('Error', 'Something went wrong.');
    //     return;
    //   }
    //   console.log('🚀 ~ postData68 ~ filesData:', filesData?.resData.data?.data);

    //   const reqObj: any = {
    //     visibility: 'Public',
    //     hexCode: TEXT_POST_COLOR,
    //   };
    //   if (caption) reqObj['subText'] = caption;
    //   if (postCaption) reqObj['text'] = postCaption;
    //   reqObj['media'] = filesData?.resData.data?.data?.media;

    //   if (filesData?.resData.data?.data?.audio)
    //     reqObj['audio'] = filesData?.resData.data?.data?.audio;

      if (selectedUsers && selectedUsers.length > 0) {
        reqObj['visibility'] = 'Private';
        reqObj['receiver'] = selectedUsers[0]._id; // Assuming selectedUsers is the array you want to pass
      }
      console.log('🚀 ~ postData ~ reqObj:', reqObj);
    //   console.log('🚀 ~ postData ~ reqObj:', reqObj);

    //   mutateAsync(reqObj, {
    //     onSuccess: data => {
    //       console.log('🚀 ~ postData69 ~ data:', data?.data?.post);
    //       // if (data.status !== 200) {
    //       //   setIsLoading(false);
    //       //   alert(data?.resData?.message ?? 'Something went wrong');
    //       //   return;
    //       // }
    //     },
    //     onError: (err: any) => {
    //       const errorMessageObject = JSON.parse(err?.message);
    //       const errorMessage = errorMessageObject?.message;
    //       Alert.alert('Error', errorMessage);
    //       console.log(err, 'lklklk');
    //     },
    //   });

    //   // postData(Api.baseUrl + 'post', reqObj, { 'Content-Type': 'application/json' }).then(data => {

    //   // });
    // });

    Toast.show({
      type: 'success',
      text1: 'Your post will be uploaded.',
    });
    // setTimeout(
    //   () => {
    setIsLoading(false);
    const tabName: any = 'BottomTabs';
    reset({
      index: 0,
      routes: [{ name: tabName }],
    });

    // dispatchNavigation(StackActions.popToTop());
    // goBack();
    //   },
    //   mediaType === 'PHOTO' ? 100 : 10000,
    // );
    // })
    // .catch(() => setIsLoading(false));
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
                    className="w-full h-full"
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
        onPressTo={openSelectUserSheet}
        visibility={visibility}
        setVisiblity={setVisiblity}
        sheetRef={postOptSheetRef}
        snapPoints={snapPoints}
      />
      <SelectUserBotttom
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        sheetRef={selectUserSheetRef}
      />
    </>
  );
};

export default PostPreviewScreen;
