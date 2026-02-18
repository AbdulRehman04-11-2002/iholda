import {
  ImageBackground,
  Pressable,
  View,
  Image,
  Text,
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableWithoutFeedback,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import mime from 'mime';
import * as RNFS from '@dr.pogodin/react-native-fs';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addMoment, replaceMoments, resetState } from '../../../store/moments/momentsSlice';
import { PostScreenParams } from '../../../types/MomentsTypes';
import { useCreatePostMutation } from '../../../services/profile/profile.mutation';
import { TEXT_POST_COLOR } from '../constants';
import { toast } from 'sonner-native';
import Video, { ResizeMode } from 'react-native-video';
// Note: Audio recording functionality requires expo-av or another recording library
// import { Audio } from 'expo-av'; // Uncomment if using expo-av

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import PostVisiblityBottom from '../../feed/components/PostVisiblityBottom';
import { uploadFile } from '../../../services/client/Upload';
import {
  addPost,
  completeProgress,
  updateProgress,
  updateProgressByScale,
} from '../../../store/postProgress/progressSlice';
import { generateUniqueId, mapProgress } from '../../../utils/helpers';
import { createThumbnail } from 'react-native-create-thumbnail';
import { getApiErrorMessage } from '../../../services/client/error';
import { userSelector } from '../../../store/auth/userSelectors';
import { progressSelector } from '../../../store/postProgress/progressSelector';
import { SelectUserBottomModal } from '../../feed/components/SelectUserBottomModal';
import { storage } from '../../../storage/storage';
import { saveNewPost } from '../../../store/uiSlice';
import { getImageLink } from '../helpers/imageHelpers';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import RNFetchBlob from 'react-native-blob-util';
import { Video as VideoCompressor } from 'react-native-compressor';
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import {
  useCreateHashtagMutation,
  useGetAllHashtagsMutation,
  useGetHashtagsMutation,
} from '../../../services/hashtag/hashtag.mutation';
import Screen from '../../../components/Screen';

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
  const [visibility, setVisiblity] = useState('Everyone');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [hashTagOrMention, setHashTagOrMention] = useState('');
  const [allHashtags, setAllHashtags] = useState<any>([]);
  const getHashtagByNameMutation = useGetHashtagsMutation();
  const createHashtagMutation = useCreateHashtagMutation();
  const getAllHashtagsMutation = useGetAllHashtagsMutation();
  const [captionData, setCaptionData] = useState<any>([]);
  const [textInputValue, setTextInputValue] = useState<any>('');
  // console.log('textinput,', textInputValue);

  const [userList, setUserList] = useState<any>([]);
  const captionInputRef = useRef<TextInput>(null);

  const handleAddHashtag = (hashText: any) => {
    setCaption((prev: any) => `${prev} #${hashText} `);
  };

  const handleAddMention = (username: any) => {
    setCaption((prev: any) => `${prev} @${username}`);
  };

  const onChangeHashTag = async inputText => {
    setCaption(inputText);

    // Split the input text into words
    const words = inputText.split(/\s+/); // Split by any whitespace (space or newline)
    const lastWord = words[words.length - 1];
    const previousWord = words[words.length - 2];

    // Extract all hashtags from text for tracking
    const hashtags = words
      .filter(word => word.startsWith('#') && word.length > 1)
      .map(word => word.replace(/[^a-zA-Z0-9#]/g, ''));

    setCaptionData(hashtags.join(' '));

    // Handle mentions logic (keeping your existing logic)
    if (lastWord.startsWith('@') && lastWord.length > 1) {
      toggleListVisibility('mention');
    }

    // Hashtag handling:
    // Case 1: User is currently typing a hashtag
    if (lastWord.startsWith('#') && lastWord.length > 1) {
      toggleListVisibility('hashtag');
      // Don't make API call yet as they're still typing
    }
    // Case 2: User just completed a hashtag (added space/newline after it)
    else if (
      previousWord &&
      previousWord.startsWith('#') &&
      previousWord.length > 1 &&
      (lastWord === '' || !lastWord.startsWith('#'))
    ) {
      // Process the completed hashtag
      const tagName = previousWord.slice(1).replace(/[^a-zA-Z0-9]/g, '');

      if (tagName) {
        toggleListVisibility('hashtag');
        try {
          const response: any = await getHashtagByNameMutation.mutateAsync({ name: tagName });

          // If hashtag doesn't exist, create it
          const found = response?.data?.data ?? response?.data ?? response?.data?.data?.data;

          if (!found) {
            const createResponse = await createHashtagMutation.mutateAsync({ name: tagName });
          }
        } catch (error) {
          try {
            const createResponse = await createHashtagMutation.mutateAsync({ name: tagName });
            const response: any = await getAllHashtagsMutation.mutateAsync();
            setAllHashtags(
              response?.data?.data?.data ?? response?.data?.data ?? response?.data ?? []
            );
          } catch (innerError) {
          }
        }
      }
    }
  };

  const toggleListVisibility = (listType: any) => {
    setHashTagOrMention(prev => (prev === listType ? '' : listType));
  };

  const { user } = useSelector(userSelector);
  // console.log(JSON.stringify(user, null, 2));
  const [isPostVisibilityVisible, setIsPostVisibilityVisible] = useState(false);

  const [headers, setHeaders] = useState<Headers>();

  const { data: followersPayload } = useUserFollowersQuery(user?._id, !!user?._id);
  useEffect(() => {
    const users =
      followersPayload?.data?.users ?? followersPayload?.data?.data ?? followersPayload?.data ?? [];
    if (!Array.isArray(users)) return;
    setUserList(users);
  }, [followersPayload]);

  const postsProgresses = useSelector(progressSelector);
  const { mutateAsync } = useCreatePostMutation();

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

  const openPostSheet = () => {
    setIsPostVisibilityVisible(true);
  };

  const closePostSheet = () => {
    setIsPostVisibilityVisible(false);
  };
  const createPost = filesData => {
    // Handle errors and inappropriate content
    if (filesData?.status === 400) {
      toast.error('Unable to upload', {
        description: 'Your post contains inappropriate content.',
      });
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    if (filesData?.status !== 200 && filesData?.statusCode !== 200) {
      const errorMessage = filesData?.message || 'Something went wrong.';
      toast.error(errorMessage);
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }

    // Create the request object
    const reqObj = {
      visibility: visibility === 'Everyone' ? 'Public' : 'Private',
      hexCode: TEXT_POST_COLOR,
    };

    if (postCaption) reqObj.subText = postCaption;
    if (caption) reqObj.text = caption;

    // Handle private messages
    if (selectedUsers && selectedUsers.length > 0) {
      reqObj.receiver = selectedUsers[0]._id;
      reqObj.visibility = 'Private';
    }

    // Extract media data from response
    let mediaId, thumbnailId, mediaType;

    try {
      const responseData = filesData.resData?.data;
      if (responseData) {
        // Handle both video and image formats from response
        if (responseData.data && responseData.data.video) {
          mediaId = responseData.data.video;
          mediaType = 'video/mp4';
        } else if (responseData.data && responseData.data.photo) {
          mediaId = responseData.data.photo;
          mediaType = 'image/jpeg';
        } else if (responseData.data && responseData.data.media) {
          mediaId = responseData.data.media;
          mediaType = mime.getType(moments[0]?.localUri)?.toLowerCase()?.includes('video')
            ? 'video/mp4'
            : 'image/jpeg';
        }

        if (responseData.data && responseData.data.thumbnail) {
          thumbnailId = responseData.data.thumbnail;
        }
      }
    } catch (error) {
      console.error('Error extracting media IDs:', error);
    }

    // Add media and thumbnail to request
    reqObj.media = [];

    if (mediaId) {
      if (Array.isArray(mediaId)) {
        reqObj.media.push({ mediaId: mediaId[0], mediaType });
      } else {
        reqObj.media.push({ mediaId, mediaType });
      }
    }

    if (thumbnailId) {
      if (Array.isArray(thumbnailId)) {
        reqObj.thumbnail = { mediaId: thumbnailId[0], mediaType: 'image/png' };
      } else {
        reqObj.thumbnail = { mediaId: thumbnailId, mediaType: 'image/png' };
      }
    }

    // Make the API call
    mutateAsync(reqObj)
      .then(data => {
        dispatch(completeProgress({ id: filesData?.id }));
        dispatch(saveNewPost(true));
        toast.success('Success', {
          description: 'Post created successfully',
          duration: 2000,
        });
      })
      .catch(err => {
        toast.error(getApiErrorMessage(err));
        dispatch(completeProgress({ id: filesData?.id }));
      });
  };

  const makePost = async () => {
    try {
      if (isLoading) return;
      setIsLoading(true);

      // Check if there's already an ongoing upload
      const ongoingUpload = postsProgresses.some(progress => !progress.isCompleted);
      if (ongoingUpload) {
        toast.error('An upload is already in progress.', {
          description: 'Please wait until it completes before trying again.',
          duration: 2000,
        });
        setIsLoading(false);
        return;
      }

      const mediaUri = moments[0]?.localUri;
      
      if (!mediaUri) {
        toast.error('No media found', {
          description: 'Please select a photo or video to post.',
          duration: 2000,
        });
        setIsLoading(false);
        return;
      }

      // Generate tracking ID
      const trackingId = generateUniqueId();

      // Determine if media is video or image
      const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');

      // Add post to state with thumbnail for UI update
      dispatch(
        addPost({
          thumbnail: (Platform.OS === 'ios' ? '' : 'file://') + mediaUri,
          id: trackingId,
          isCompleted: false,
          progress: 0,
        })
      );

      // Navigate to home screen
      setIsLoading(false);
      const tabName = 'BottomTabs';
      reset({
        index: 0,
        routes: [{ name: tabName }],
      });

      try {
        if (isVideo) {
          // Initialize progress at 5% to show activity has started
          dispatch(updateProgress({ id: trackingId, progress: 5 }));

          // Compress video first (progress range: 5-40%)
          const result = await VideoCompressor.compress(
            mediaUri,
            { compressionMethod: 'auto' },
            cProgress => {
              // Scale compression progress to be 5-40% of total progress
              // Make sure we never exceed 40%
              const progressPercentage = Math.min(40, 5 + Math.round(cProgress * 35));
              dispatch(updateProgress({ id: trackingId, progress: progressPercentage }));
            }
          );

          // Update progress to show compression is complete (40%)
          dispatch(updateProgress({ id: trackingId, progress: 40 }));

          // Create thumbnail (progress moves to 45%)
          const thumbnailResult = await createThumbnail({
            url: result,
            timeStamp: 1000,
          });

          dispatch(updateProgress({ id: trackingId, progress: 45 }));

          // Prepare upload data array
          const uploadData = [];

          // Process video path for iOS
          let processedVideoPath = result;
          if (Platform.OS === 'ios') {
            if (result.startsWith('file://')) {
              processedVideoPath = result.replace('file://', '');
            }
            if (processedVideoPath.startsWith('/var/')) {
              processedVideoPath = processedVideoPath.replace('/var/', '/private/var/');
            }
            
            // Verify file exists before proceeding
            try {
              const videoExists = await RNFS.exists(processedVideoPath);
              if (!videoExists) {
                // Try alternative path
                const altPath = processedVideoPath.replace('/private/var/', '/var/');
                const altExists = await RNFS.exists(altPath);
                if (altExists) {
                  processedVideoPath = altPath;
                } else {
                  throw new Error('Compressed video file not found');
                }
              }
            } catch (error) {
              console.error('Video file check error:', error);
              throw error;
            }
          }

          // Validate processedVideoPath before wrapping
          if (!processedVideoPath || processedVideoPath.trim() === '') {
            throw new Error('Invalid processed video path');
          }

          // Add video
          uploadData.push({
            name: 'media',
            filename: result?.split('/')?.pop(),
            type: mime.getType(result),
            data: RNFetchBlob.wrap(processedVideoPath),
          });

          // Add thumbnail
          if (thumbnailResult?.path) {
            const thumbnailPath = thumbnailResult.path;
            
            // Validate thumbnail path
            if (!thumbnailPath || thumbnailPath.trim() === '') {
              console.warn('Invalid thumbnail path, skipping thumbnail upload');
            } else {
              uploadData.push({
                name: 'thumbnail',
                filename: thumbnailPath?.split('/')?.pop(),
                type: mime.getType(thumbnailPath) || 'image/jpeg',
                data: RNFetchBlob.wrap(thumbnailPath),
              });
            }
          }

          // Call uploadFile function with modified progress callback for continuous progress
          const accessToken = storage.getString('accessToken');
          
          uploadFile(
            uploadData,
            (data, responseId) => {
              createPost({
                status: data?.statusCode,
                resData: data,
                id: responseId,
              });
            },
            trackingId,
            (postId, progress) => {
              // Scale the upload progress to be between 45-100%
              // Ensure we cap at 100 to prevent values going too high
              const scaledProgress = Math.min(100, 45 + Math.round(progress * 55));
              dispatch(
                updateProgress({
                  id: postId,
                  progress: scaledProgress,
                })
              );
            },
            accessToken
          );
        } else {
          // For image posts - simpler process
          const uploadData = [];

          // Process iOS file path
          let processedUri = mediaUri;
          if (Platform.OS === 'ios') {
            // Handle different iOS URI formats
            if (mediaUri.startsWith('file://')) {
              processedUri = mediaUri.replace('file://', '');
            }
            // Fix /var path to /private/var
            if (processedUri.startsWith('/var/')) {
              processedUri = processedUri.replace('/var/', '/private/var/');
            }
          }

          // Check if file exists on iOS
          if (Platform.OS === 'ios') {
            try {
              const exists = await RNFS.exists(processedUri);
              
              if (!exists) {
                // Try alternative path without /private
                const altPath = processedUri.replace('/private/var/', '/var/');
                const altExists = await RNFS.exists(altPath);
                
                if (altExists) {
                  processedUri = altPath;
                } else {
                  throw new Error('File not found at expected location');
                }
              }
            } catch (error) {
              console.error('File existence check error:', error);
              throw error;
            }
          }

          // Validate processedUri before wrapping
          if (!processedUri || processedUri.trim() === '') {
            throw new Error('Invalid processed file path');
          }

          // Add image
          uploadData.push({
            name: 'photo',
            filename: mediaUri?.split('/')?.pop(),
            type: mime.getType(mediaUri) || 'image/jpeg',
            data: RNFetchBlob.wrap(processedUri),
          });

          // Call uploadFile function
          const accessToken = storage.getString('accessToken');
          
          uploadFile(
            uploadData,
            (data, responseId) => {
              createPost({
                status: data?.statusCode,
                resData: data,
                id: responseId,
              });
            },
            trackingId,
            (postId, progress) => {
              // Ensure progress never exceeds 100
              const cappedProgress = Math.min(100, progress);
              dispatch(
                updateProgress({
                  id: postId,
                  progress: cappedProgress,
                })
              );
            },
            accessToken
          );
        }
      } catch (error) {
        console.error('Media upload error:', error);
        dispatch(completeProgress({ id: trackingId }));
        toast.error('Upload failed', {
          description: error?.message || 'There was an error uploading your media.',
          duration: 3000,
        });
      }
    } catch (error) {
      console.error('makePost error:', error);
      setIsLoading(false);
      toast.error('Something went wrong. Please try again.', {
        description: error?.message || 'Unknown error occurred',
        duration: 3000,
      });
    }
  };

  useEffect(() => {
    const result = storage.getString('tokensAndQueryId');

    const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));

    const headers = new Headers();
    headers.append('accessToken', accessToken);
    setHeaders(headers);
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
      setIsShareUserListVisible(false);
    }
  }, [selectedUsers]);
  const source = useMemo(() => ({ uri: `file://${moments[0]?.localUri}` }), [moments]);

  const getAllHashTags = async () => {
    try {
      toggleListVisibility('hashtag');
      const response: any = await getAllHashtagsMutation.mutateAsync();
      setAllHashtags(response?.data?.data?.data ?? response?.data?.data ?? response?.data ?? []);
    } catch (error) {
    }
  };
  return (
    <Screen statusBarStyle="dark-content"><>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1">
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
                        paused={isLoading}
                        // au
                        style={{ width: '100%', height: '100%' }}
                        resizeMode={ResizeMode.COVER}
                        // useNativeControls
                        source={source}
                      />
                    ) : moments[0]?.type === 'PHOTO' ? (
                      <Image resizeMode="cover" className="flex-1 w-full" source={source} />
                    ) : postType === 'Text' ? (
                      <>
                        <View
                          style={{ backgroundColor: TEXT_POST_COLOR }}
                          className={`w-full h-full justify-center items-center`}
                        >
                          <Text
                            style={{
                              zIndex: 9999,
                              fontSize: 19,
                              color: 'black',
                              textAlign: 'center',
                            }}
                          >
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
                      }}
                    >
                      <View className="px-6">
                        <Header showBackIcon backIconColor="white" />
                      </View>
                      {/* <View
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
                      </View> */}
                      <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1 }}
                      >
                        <View
                          className="w-full px-[13px] absolute bottom-0"
                          style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}
                        >
                          <View
                            className={`w-full ${
                              hashTagOrMention ? 'h-[542px]' : 'min-h-[191px]'
                            } rounded-[20px] bg-white py-[21px] px-[23px] flex-1`}
                          >
                            <TextInput
                              ref={captionInputRef}
                              className="bg-white text-black text-[15px] min-h-[63px]"
                              multiline
                              placeholderTextColor="#000"
                              placeholder="Add your text...."
                              value={caption}
                              onChangeText={onChangeHashTag}
                              returnKeyType="done"
                              blurOnSubmit
                              submitBehavior="blurAndSubmit"
                              onSubmitEditing={() => {
                                captionInputRef.current?.blur();
                                Keyboard.dismiss();
                              }}
                            />
                            <View
                              className={`flex-row items-center gap-[19px] justify-center ${
                                !hashTagOrMention ? 'pt-[39px]' : 'pt-[59px]'
                              }`}
                            >
                              <TouchableOpacity
                                onPress={getAllHashTags}
                                className={`w-[91px] h-[25px] rounded-[5px] p-[3px] ${
                                  hashTagOrMention === 'hashtag' ? 'bg-[#000000]' : 'bg-[#585757]'
                                } justify-center items-center`}
                              >
                                <Text className="text-[15px] text-white tracking-[-0.64px]">
                                  #hashtags
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => toggleListVisibility('mention')}
                                className={`w-[91px] h-[25px] rounded-[5px] p-[3px] ${
                                  hashTagOrMention === 'mention' ? 'bg-[#000000]' : 'bg-[#585757]'
                                } justify-center items-center`}
                              >
                                <Text className="text-[15px] text-white tracking-[-0.64px]">
                                  @mention
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <View className="pt-[26px] flex-1">
                              {hashTagOrMention && <View className="bg-[#090808] h-[1px]" />}
                              {hashTagOrMention === 'hashtag' && (
                                <View className="pt-[18.5px] flex-1">
                                  <FlatList
                                    data={allHashtags}
                                    keyExtractor={item => item.id}
                                    showsVerticalScrollIndicator={false}
                                    renderItem={({ item }) => (
                                      <TouchableOpacity
                                        className="pb-[25px]"
                                        onPress={() => handleAddHashtag(item?.name)}
                                      >
                                        <Text className="text-[#090909] text-[15px]">
                                          {`#${item?.name}`}
                                        </Text>
                                      </TouchableOpacity>
                                    )}
                                    keyboardShouldPersistTaps="handled"
                                    contentContainerStyle={{ paddingBottom: 25 }}
                                  />
                                </View>
                              )}
                              {hashTagOrMention === 'mention' && (
                                <View className="pt-[18.5px] flex-1">
                                  <FlatList
                                    data={userList}
                                    keyExtractor={item => item._id ?? item.id}
                                    renderItem={({ item }) => {
                                      const profilePhoto =
                                        typeof item?.photo === 'string'
                                          ? item.photo
                                          : item?.photo?.mediaId
                                          ? getImageLink(item.photo.mediaId)
                                          : undefined;
                                      const displayName =
                                        item?.fullname ??
                                        item?.fullName ??
                                        item?.firstName ??
                                        item?.name ??
                                        '';

                                      return (
                                        <View className="pt-[19.79px]">
                                          <View className="flex-row items-center justify-between">
                                            <View className="flex-row items-center gap-[8.1px]">
                                              <CustomProfileAvatar
                                                photo={profilePhoto}
                                                userName={item?.userName}
                                                size={54}
                                              />
                                              <View className="gap-[2.7px]">
                                                <Text className="text-[#090909] text-[13.5px]">
                                                  {item?.userName}
                                                </Text>
                                                {displayName ? (
                                                  <Text className="text-[#090909] text-[10.8px]">
                                                    {displayName}
                                                  </Text>
                                                ) : null}
                                              </View>
                                            </View>
                                            <TouchableOpacity
                                              onPress={() => handleAddMention(item?.userName)}
                                              className="w-[78.79px] h-[29.2px] border border-[#090909] rounded-full items-center justify-center"
                                            >
                                              <Text className="text-[#090909] text-[10.8px]">
                                                @mention
                                              </Text>
                                            </TouchableOpacity>
                                          </View>
                                        </View>
                                      );
                                    }}
                                    keyboardShouldPersistTaps="handled"
                                    contentContainerStyle={{ paddingBottom: 25 }}
                                  />
                                </View>
                              )}
                            </View>
                          </View>
                        </View>
                      </KeyboardAvoidingView>
                    </View>
                  </View>
                ) : null}
              </View>
              <View
                className="flex-row w-full px-6 bg-black"
                style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}
              >
                <Pressable
                  onPress={openPostSheet}
                  hitSlop={12}
                  className="w-1/2 items-center flex-row"
                >
                  <Text className="text-[#999999]">To:</Text>
                  <Text className="text-white ml-3 justify-center">
                    {selectedUsers?.length > 0 ? selectedUsers[0].userName : 'Everyone'}
                  </Text>
                  <MaterialIcons name="keyboard-arrow-down" color="white" size={16} />
                </Pressable>
                <Pressable
                  onPress={makePost}
                  className="bg-white rounded-full py-2 w-1/2 items-center justify-center"
                >
                  <Text className="text-black">Post</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoid>
        </View>
      </TouchableWithoutFeedback>
      <PostVisiblityBottom
        onPressTo={() => {
          // openSelectUserSheet();
          setIsShareUserListVisible(true);
          // setVisiblity('/To');
        }}
        isVisible={isPostVisibilityVisible}
        setIsVisible={setIsPostVisibilityVisible}
        visibility={visibility}
        setVisiblity={(v: string) => {
          setVisiblity(v);
          if (v === 'Everyone') {
            setSelectedUsers([]);
          }
        }}
      />
      <SelectUserBottomModal
        selectedUsers={selectedUsers}
        setSelectedUsers={setSelectedUsers}
        isVisible={isShareUserListVisible}
        setIsVisible={setIsShareUserListVisible}
        modalOpen={false}
      />
    </></Screen>
  );
};

export default PostPreviewScreen;
