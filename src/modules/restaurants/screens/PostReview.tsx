import {
  ImageBackground,
  Pressable,
  View,
  Image,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
  Alert,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  NavigationProp,
  StackActions,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import Input from '../../../components/Input';
import mime from 'mime';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { Video as VideCompressor, Image as ImageCompresor } from 'react-native-compressor';
import CircularProgress from 'react-native-circular-progress-indicator';

import PostPreviewSideActionBar from '../../moments/components/PostPreviewSideActionBar';
import { MomentsStackParamList } from '../../moments/MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useRef, useState } from 'react';
import Video, { ResizeMode } from 'react-native-video';
import { resetState } from '../../../store/moments/momentsSlice';
import { PostScreenParams } from '../../../types/MomentsTypes';
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { TEXT_POST_COLOR } from '../../moments/constants';
import { text as themeText } from '../../../theme/text';
import { useKeyboardVisible } from '../../../hooks/useKeyboardVisible';
import Toast from 'react-native-toast-message';
import AppKeyboardAvoidView from '../../../components/AppKeyboardAvoidView';
import { generateUniqueId } from '../../../utils/helpers';
import RNFetchBlob from 'react-native-blob-util';
import { uploadFile, uploadWithNotif } from '../../../services/Upload';
import { tokensSelector } from '../../../store/auth/userSelectors';
import { Platform } from 'react-native';

const PostReview = ({ route }: { route?: { params: any } }) => {
  const [caption, setCaption] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [postProgress, setPostProgress] = useState(0);
  const { token } = useSelector(tokensSelector);
  //   console.log('~ isLoading:', isLoading);
  // const [recording, setRecording] = useState<Audio.Recording | undefined>();
  // const [isRecording, setIsRecording] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [selectedRating, setSelectedRating] = useState(4);
  const [selectedCategory, setSelectedCategory] = useState('service');

  const restaurantId = route?.params?.restaurantId;
  const ref_input: any = useRef();
  // const isKeyboardVisible = useKeyboardVisible();

  // useEffect(() => {
  //   setTimeout(() => {
  //     setIsKeyboardVisible(keyboardVisible)
  //   }, 100);
  // },[keyboardVisible])

  const { dispatch: dispatchNavigation, goBack, reset } = useNavigation<NavigationProp<any>>();
  const { bottom } = useSafeAreaInsets();
  const { mutateAsync } = useMutation(Api.createRating);

  const { postType, text } = route ? route.params : { postType: 'PHOTO', text: '' };

  const isFocused = useIsFocused();
  const dispatch = useDispatch();

  const { caption: postCaption } = useSelector(postMomentsParamsSelector);
  const moments = useSelector(allMomentsSelector);

  async function postData(url = '', data: FormData) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          ...Api._getAuthorization(),
        },
        body: data,
      });
      const resData = await response.json();

      return { resData, status: response.status };
    } catch (error) {
      console.log('🚀 ~ postData ~ error:', error);
      return { status: 502 };
    }
  }

  const handlePostRestaurantReview = async () => {
    if (isLoading) return;
    setIsLoading(true);

    // let formdata = new FormData();
    const mediaUri = moments[0]?.localUri;
    // const mediaType = moments[0]?.type;

    let imageObject, videoObject;

    const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');

    if (mediaUri) {
      if (isVideo) {
        const result = await VideCompressor.compress(
          mediaUri.replace('file://', ''),
          { compressionMethod: 'auto' },
          cProgress => {
            const progress = (cProgress * 100).toString();
            let progressPercentage = parseInt(progress);
            setPostProgress(progressPercentage - progressPercentage / 2);
          }
        );

        // const newVideoUri = 'file://' + mediaUri;
        let newVideoUri = result;
        // if (newVideoUri.includes('file://')) newVideoUri = newVideoUri.replace('file://', '');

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

    const media: any = imageObject?.uri ? imageObject : videoObject;

    // if (media) formdata.append('media', media);

    const id = generateUniqueId();

    const uploadData = [
      {
        name: 'media',
        filename: media?.name,
        type: media?.type,
        data: RNFetchBlob.wrap(media?.uri),
      },
    ];
    uploadFile(
      uploadData,
      (d, rId) => {
        console.log('🚀 ~ makePost ~ d:', d);
        if (d?.statusCode === 400) {
          setIsLoading(false);
          Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
          return;
        }
        if (d?.statusCode !== 200) {
          setIsLoading(false);
          Alert.alert('Error', 'Something went wrong.');
          return;
        }

        const reqData: any = {
          post: {
            media: d.data?.data?.media,
          },
          star: selectedRating,
          to: restaurantId,
          categories: [selectedCategory],
        };

        if (caption.trim().length) reqData.post['text'] = caption;

        setPostProgress(100);

        mutateAsync(reqData, {
          onSuccess: data => {
            console.log('🚀 ~ postData70 ~ data:', data?.data?.post);
            setIsLoading(false);

            reset({
              index: 1,
              routes: [
                { name: 'BottomTabs' },
                { name: 'ReviewSuccess', params: { type: 'accept' } },
              ],
            });
            return;
          },
          onError: (err: any) => {
            setIsLoading(false);
            setPostProgress(0);
            const errorMessageObject = JSON.parse(err?.message);
            const errorMessage = errorMessageObject?.message;
            Alert.alert('Error', errorMessage);
          },
        });
      },
      id,
      (postId, progress) => {
        // dispatch(updateProgress({ id: postId, progress }));
        if (isVideo) {
          // const videoProgress = progress <= 50 ? 50:
          setPostProgress(progress <= 50 ? 50 : progress);
        } else setPostProgress(progress);
        // if (progress >= 50) setPostProgress(parseInt((progress - 50).toString()));
      },
      token
    );

    return;
  };

  useEffect(() => {
    return () => {
      dispatch(resetState());
    };
  }, []);

  return (
    <AppKeyboardAvoidView>
      <View className="flex-1 justify-center ">
        {isLoading && (
          <View className="absolute w-full h-full z-[999999999] justify-center items-center">
            <CircularProgress
              value={postProgress}
              inActiveStrokeColor={'#ffff'}
              inActiveStrokeOpacity={1}
              progressValueColor={'#fff'}
              valueSuffix={'%'}
              activeStrokeWidth={8}
              inActiveStrokeWidth={8}
              radius={60}
              progressValueFontSize={18}
              valueSuffixStyle={{ fontSize: 18 }}
              onAnimationComplete={() => {
                // alert('callback');
              }}
            />
          </View>
        )}
        <View style={{ flex: 1, width: '100%', zIndex: 9999 }}>
          {/* {isLoading && (
            <View className="w-full h-full justify-center items-center bg-[transparent] z-[99999] absolute">
              <ActivityIndicator size={'large'} color={'#FFF'} />
            </View>
          )} */}
          {isFocused ? (
            <View className="w-full h-full">
              {moments[0]?.type === 'VIDEO' ? (
                <Video
                  repeat
                  // isLooping
                  // shouldPlay={true}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode={ResizeMode.COVER}
                  // useNativeControls
                  source={{
                    uri: moments[0].localUri,
                    // overrideFileExtensionAndroid: "mp4"
                  }}
                />
              ) : moments[0]?.type === 'PHOTO' ? (
                <Image
                  resizeMode="cover"
                  className="flex-1 w-full"
                  source={{
                    uri: moments[0].localUri?.includes('file://')
                      ? moments[0].localUri
                      : 'file://' + moments[0].localUri,
                  }}
                />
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
                  className={`bottom-${
                    isKeyboardVisible ? 0 : 2
                  } absolute w-full justify-center items-center px-${isKeyboardVisible ? 0 : 5}`}>
                  <View className="flex-row justify-center gap-2 bottom-4">
                    {[1, 2, 3, 4, 5].map(e => (
                      <TouchableOpacity onPress={() => setSelectedRating(e)}>
                        {selectedRating >= e ? (
                          <Antdesign key={e} name="star" color={'#ffc859'} size={30} />
                        ) : (
                          <Antdesign key={e} name="staro" color={'#FFF'} size={30} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>

                  {isKeyboardVisible ? (
                    <View className={'w-full bg-white rounded-t-2xl px-2 pb-10'}>
                      <TouchableOpacity
                        // onPress={Keyboard.dismiss}
                        onPress={() => setIsKeyboardVisible(false)}>
                        <Icons.CrossIcon className="ml-1 mt-2 mb-3" />
                      </TouchableOpacity>
                      <View className={'border border-[#d9d7d7] rounded-2xl pt-5 px-4 pb-2'}>
                        <Input
                          // ref=/{ref_input}
                          autoFocus
                          value={caption}
                          onChangeText={setCaption}
                          placeholder={'Add your experience and review here. (Optional)'}
                          customInputClass={!isKeyboardVisible ? 'w-full' : 'w-full px-0 py-0'}
                          style={{ color: isKeyboardVisible ? 'black' : 'white' }}
                          placeholderTextColor={isKeyboardVisible ? '#000' : '#fff'}
                        />

                        <View className="flex-row gap-2 mt-24">
                          {['service', 'food', 'hygiene'].map(c => (
                            <TouchableOpacity
                              onPress={() => setSelectedCategory(c)}
                              className="bg-[#740ef5] py-2 px-3 rounded-md items-center justify-center flex-row flex-1">
                              <Text
                                className={themeText({
                                  type: 'm16',
                                  class: `text-white capitalize`,
                                })}>
                                {c}
                              </Text>
                              <View className="border border-white items-center justify-center rounded-full h-[14] w-[14] overflow-hidden ml-2">
                                <View
                                  className={`bg-${
                                    selectedCategory === c ? 'white' : '#740ef5'
                                  } w-[7] h-[7] rounded-full`}
                                />
                              </View>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    </View>
                  ) : (
                    <View className={`w-full `}>
                      <View className={'w-full'}>
                        <TouchableWithoutFeedback
                          onPress={() => {
                            setIsKeyboardVisible(true);
                            //  setTimeout(() => {
                            //    ref_input?.current?.focus();
                            //  }, 100);
                          }}>
                          <View
                            style={{
                              borderWidth: 1,
                              borderColor: 'white',
                              paddingHorizontal: 20,
                              paddingVertical: 15,
                              borderRadius: 50,
                            }}>
                            <Text className="w-full px-0 py-0 text-white">
                              {caption.trim() ? caption : 'Write review here'}
                            </Text>
                          </View>
                        </TouchableWithoutFeedback>
                      </View>
                    </View>
                  )}
                </View>
                {/* <PostPreviewSideActionBar onPressAudio={handleAudioPress} /> */}
              </View>
            </View>
          ) : null}
        </View>
        {!isKeyboardVisible && (
          <View
            className="flex-row w-full px-6 bg-black justify-center"
            style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}>
            <Pressable
              // onPress={() => navigate('ReviewSuccess', { type: 'accept' })}
              onPress={
                // !caption.trim().length
                //   ? () => Toast.show({ type: 'info', text1: 'Please write a review.' })
                //   :
                handlePostRestaurantReview
              }
              className="bg-white rounded-full px-8 h-12 items-center justify-center">
              <Text
                className={themeText({
                  type: 'm16',
                  class: `text-center text-black`,
                })}>
                Post Review
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </AppKeyboardAvoidView>
  );
};

export default PostReview;
