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
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused, useNavigation } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Input from '../../../components/Input';
import mime from 'mime';
import * as RNFS from '@dr.pogodin/react-native-fs';
// import { FFmpegKit, FFprobeKit, SessionState } from 'ffmpeg-kit-react-native';

import PostPreviewSideActionBar from '../components/PostPreviewSideActionBar';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import {
  allMomentsSelector,
  postMomentsParamsSelector,
} from '../../../store/moments/momentsSelectors';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addMoment, replaceMoments, resetState } from '../../../store/moments/momentsSlice';
import { PostScreenParams } from '../../../types/MomentsTypes';
import { useMutation } from '@tanstack/react-query';
import { TEXT_POST_COLOR } from '../constants';
import Toast from 'react-native-toast-message';
import Video, { ResizeMode } from 'react-native-video';
// Note: Audio recording functionality requires expo-av or another recording library
// import { Audio } from 'expo-av'; // Uncomment if using expo-av

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import PostVisiblityBottom from '../../feed/components/PostVisiblityBottom';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import BottomSheet from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheet/BottomSheet';
import { uploadFile } from '../../../services/Upload';
import {
  addPost,
  completeProgress,
  updateProgress,
  updateProgressByScale,
} from '../../../store/postProgress/progressSlice';
import { generateUniqueId, mapProgress } from '../../../utils/helpers';
import { createThumbnail } from 'react-native-create-thumbnail';
import { tokensSelector, userSelector } from '../../../store/auth/userSelectors';
import useFileUpload, { OnProgressData } from 'react-native-use-file-upload';
import { progressSelector } from '../../../store/postProgress/progressSelector';
import { UploadItemI } from '../types';
import { SelectUserBottomModal } from '../../feed/components/SelectUserBottomModal';
import { useStopwatch } from '../../../hooks/useStopWatch';
import { storage } from '../../../storage/storage';
import { saveNewPost } from '../../../store/uiSlice';
import { getImageLink } from '../helpers/imageHelpers';
import RNFetchBlob from 'react-native-blob-util';
import { Video as VideoCompressor } from 'react-native-compressor';
import { useUserFollowersQuery } from '../../../api/profile/profile.query';
import { profileContentApi } from '../../../api/profile/profile.api';
import { hashtagApi } from '../../../api/hashtag/hashtag.api';
import { API_BASE_URL } from '../../../api/client/baseUrl';

const KeyboardAvoid = ({ children }: any) =>
  Platform.OS === 'ios' ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  ) : (
    <View className="flex-1">{children}</View>
  );

// const hashtags = [
//   {
//     id: '1',
//     hashText: '#holda2021',
//   },
//   {
//     id: '2',
//     hashText: '#holda2022',
//   },
//   {
//     id: '3',
//     hashText: '#holda2023',
//   },
//   {
//     id: '4',
//     hashText: '#holda2024',
//   },
//   {
//     id: '5',
//     hashText: '#holda2025',
//   },
//   {
//     id: '6',
//     hashText: '#holda2026',
//   },
//   {
//     id: '7',
//     hashText: '#holda2027',
//   },
//   {
//     id: '8',
//     hashText: '#holda2028',
//   },
//   {
//     id: '9',
//     hashText: '#holda2029',
//   },
//   {
//     id: '10',
//     hashText: '#holda2030',
//   },
//   {
//     id: '11',
//     hashText: '#holda2031',
//   },
// ];

const mention = [
  {
    id: '1',
    mentionuser: 'username1',
  },
  {
    id: '2',
    mentionuser: 'username2',
  },
  {
    id: '3',
    mentionuser: 'username3',
  },
  {
    id: '4',
    mentionuser: 'username4',
  },
  {
    id: '5',
    mentionuser: 'username5',
  },
  {
    id: '6',
    mentionuser: 'username6',
  },
  {
    id: '7',
    mentionuser: 'username7',
  },
  {
    id: '8',
    mentionuser: 'username8',
  },
  {
    id: '9',
    mentionuser: 'username9',
  },
  {
    id: '10',
    mentionuser: 'username10',
  },
  {
    id: '11',
    mentionuser: 'username11',
  },
];
const PostPreviewScreen = ({ route }: { route?: { params: PostScreenParams } }) => {
  const [caption, setCaption] = useState(
    'The content description goes..all the documentation at your startup helps your team operate more eff...'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isShareUserListVisible, setIsShareUserListVisible] = useState(false);
  // const [paused, setPaused] = useState(true);
  const [recordedUri, setRecordedUri] = useState<string | null | undefined>();
  const [isRecording, setIsRecording] = useState(false);
  const [visibility, setVisiblity] = useState('Everyone');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [hashTagOrMention, setHashTagOrMention] = useState('');
  const [allHashtags, setAllHashtags] = useState<any>([]);
  const [captionData, setCaptionData] = useState<any>([]);
  console.log('🚀 ~ PostPreviewScreen ~ captionData:', captionData);
  console.log('🚀 ~ PostPreviewScreen ~ hashTagOrMention:', hashTagOrMention);
  const [textInputValue, setTextInputValue] = useState<any>(
    'The content description goes..all the documentation at your startup helps your team operate more eff...'
  );
  // console.log('textinput,', textInputValue);

  const [userList, setUserList] = useState<any>([]);
  console.log('🚀 ~ PostPreviewScreen ~ userList:', userList);

  const handleAddHashtag = (hashText: any) => {
    setCaption((prev: any) => `${prev} #${hashText} `);
  };

  const handleAddMention = (username: any) => {
    setCaption((prev: any) => `${prev} @${username}`);
  };

  const onChangeHashTag = async (inputText) => {
    setCaption(inputText);
  
    // Split the input text into words
    const words = inputText.split(/\s+/);  // Split by any whitespace (space or newline)
    const lastWord = words[words.length - 1];
    const previousWord = words[words.length - 2];
    
    // Extract all hashtags from text for tracking
    const hashtags = words
      .filter((word) => word.startsWith('#') && word.length > 1)
      .map((word) => word.replace(/[^a-zA-Z0-9#]/g, ''));
    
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
    else if (previousWord && previousWord.startsWith('#') && previousWord.length > 1 && 
             (lastWord === '' || !lastWord.startsWith('#'))) {
      // Process the completed hashtag
      const tagName = previousWord.slice(1).replace(/[^a-zA-Z0-9]/g, '');
      
      if (tagName) {
        toggleListVisibility('hashtag');
        try {
          console.log('Processing completed hashtag:', tagName);
          const response: any = await hashtagApi.getHashtags({ name: tagName });
          console.log('Hashtag API response:', response);
          
          // If hashtag doesn't exist, create it
          const found =
            response?.data?.data ??
            response?.data ??
            response?.data?.data?.data;

          if (!found) {
            console.log('Hashtag not found, creating new one');
            const createResponse = await hashtagApi.createHashtag({ name: tagName });
            console.log('Create hashtag response:', createResponse);
          }
        } catch (error) {
          console.log('Error in hashtag API:', error);
          try {
            console.log('Creating new hashtag after error');
            const createResponse = await hashtagApi.createHashtag({ name: tagName });
            const response: any = await hashtagApi.getAllHashtags();
            setAllHashtags(
              response?.data?.data?.data ??
                response?.data?.data ??
                response?.data ??
                []
            );
            console.log('Create hashtag response:', createResponse);
          } catch (innerError) {
            console.log('Error creating hashtag:', innerError);
          }
        }
      }
    }
  };

  function endsWithSpecialCharacter(word: string) {
    return /[^\w\s]$/.test(word);
  }

  const toggleListVisibility = (listType: any) => {
    setHashTagOrMention(prev => (prev === listType ? '' : listType));
  };

  // const { token } = useSelector(tokensSelector);
  const { reset: resetStopWatch, seconds, start, stop } = useStopwatch();
  const { user } = useSelector(userSelector);
  // console.log(JSON.stringify(user, null, 2));
  const snapPoints = useMemo(() => ['25%'], []);
  const postOptSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);
  const selectUserSheetRef: React.Ref<BottomSheetMethods> = useRef<BottomSheet>(null);

  const [headers, setHeaders] = useState<Headers>();

  const { data: followersPayload } = useUserFollowersQuery(user?._id, !!user?._id);
  useEffect(() => {
    const users =
      followersPayload?.data?.users ??
      followersPayload?.data?.data ??
      followersPayload?.data ??
      [];
    if (!Array.isArray(users)) return;
    setUserList(users);
  }, [followersPayload]);

  const postsProgresses = useSelector(progressSelector);
  const { mutateAsync } = useMutation({ mutationFn: profileContentApi.createPost });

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

  // Modify startUpload to accept an existing uploadId parameter
  const startUpload = async (fileData, mediaType, uploadId) => {
    console.log('startUpload function called with:', { fileData, mediaType, uploadId });
    try {
      // Use the passed uploadId instead of generating a new one
      const trackingId = uploadId || generateUniqueId();
      
      // Only create progress tracking if not already created
      if (!uploadId) {
        dispatch(
          addPost({
            thumbnail: fileData.uri,
            id: trackingId,
            isCompleted: false,
            progress: 0,
          })
        );
      }
      
      // Update progress to show upload started
      dispatch(
        updateProgress({
          id: trackingId,
          progress: 10, // Starting progress
        })
      );
      
      // Create form data for the file
      const formData = new FormData();
      formData.append('file', {
        uri: fileData.uri,
        type: fileData.type,
        name: fileData.name,
      });
      
      // Determine the endpoint based on media type
      let endpoint = '';
      if (mediaType === 'image') {
        endpoint = 'media/image';
      } else if (mediaType === 'video') {
        endpoint = 'media/video';
      } else if (mediaType === 'thumbnail') {
        endpoint = 'media/image'; // Thumbnails use the images endpoint
      }
      
      // Make the API request
      const response = await fetch(API_BASE_URL + endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${storage.getString('accessToken')}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const responseData = await response.json();
      
      if (responseData.code !== 200 && responseData.code !== undefined) {
        // For errors, complete the progress with error flag
        dispatch(completeProgress({ id: trackingId }));
        return {
          status: responseData.code || 500,
          message: responseData.msg || 'Upload failed',
          id: trackingId,
          mediaType: mediaType
        };
      }
      
      // Update progress as upload completes - only if this is the final step
      if (mediaType !== 'thumbnail') {
        dispatch(
          updateProgress({
            id: trackingId,
            progress: 100, // Complete the progress
          })
        );
      } else {
        // For thumbnail, we're in a multi-step process, so don't show 100% yet
        dispatch(
          updateProgress({
            id: trackingId,
            progress: 60,
          })
        );
      }
      
      // Always return the same ID that was used for tracking
      return {
        status: responseData.code || 200,
        data: responseData.data,
        message: responseData.msg || 'Upload successful',
        id: trackingId,
        mediaType: mediaType
      };
      
    } catch (error) {
      console.error('Upload error:', error);
      // Complete the progress to remove it on error
      if (uploadId) {
        dispatch(completeProgress({ id: uploadId }));
      }
      return {
        status: 500,
        message: 'Upload failed: ' + error.message,
        error: error.message,
        id: uploadId || generateUniqueId(),
        mediaType: mediaType
      };
    }
  };

  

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
  const closeSelectUserSheet = () => {
    selectUserSheetRef.current?.close();
  };

  const openPostSheet = () => {
    postOptSheetRef.current?.snapToIndex(0);
  };

  const closePostSheet = () => {
    postOptSheetRef.current?.close();
  };

  function generateRandomId(length: number) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  const convertImageToVideo = async (mediaPath: string) => {
    try {
      const isVideo = mime.getType(mediaPath)?.toLowerCase()?.includes('video');
      if (isVideo) return mediaPath;

      if (!mediaPath.includes('private')) {
        mediaPath = mediaPath.replace('/var', '/private/var');
      }
      mediaPath = mediaPath.replace('file://', '');

      const randomId = generateRandomId(4);
      const outputPath =
        Platform.OS === 'ios' ? `${RNFS.LibraryDirectoryPath}/` : `${RNFS.CachesDirectoryPath}/`;

      let outputFilePath = `${outputPath}${randomId}${mediaPath?.split('/')?.pop()}`;
      if (!isVideo) outputFilePath = outputFilePath.replace(/\.[^.]+$/, '.mp4');

      const command = `-loop 1 -i ${mediaPath} -c:v libx264 -t ${seconds} -pix_fmt yuv420p -vf scale=${1280}:${720} ${outputFilePath}`;
      console.log('~ command:', command);

      // Execute ffmpeg command
      // const result = await FFmpegKit.execute(command);

      // const resultState = await result.getState();
      // console.log('~ resultState:', resultState);

      resetStopWatch();

      // if (resultState === SessionState.COMPLETED) {
      //   console.log('Audio added successfully');
      //   // Handle success
      //   console.log('~ outputFilePath:', outputFilePath);

      //   return outputFilePath;
      // } else {
      //   console.log('Error adding audio:', result);

      //   // Handle error
      // }
      return null;
    } catch (error) {
      console.error('Error adding audio to video:', error);
      resetStopWatch();
      return null;
    }
  };

  const addAudioToVideo2 = async (mediaPath: string, audioPath: string) => {
    try {
      setIsLoading(true);

      const isVideo = mime.getType(mediaPath)?.toLowerCase()?.includes('video');
      if (!isVideo) {
        const convertedVideo = await convertImageToVideo(mediaPath);
        if (!convertedVideo) return null;
        mediaPath = convertedVideo;
      }

      if (!mediaPath.includes('private')) {
        mediaPath = mediaPath.replace('/var', '/private/var');
      }
      mediaPath = mediaPath.replace('file://', '');

      if (!audioPath.includes('private')) {
        audioPath = audioPath.replace('/var', '/private/var');
      }
      audioPath = audioPath.replace('file://', '');

      // Get duration of video and audio
      let videoSession = null;
      // if (isVideo) videoSession = await FFprobeKit.getMediaInformation(mediaPath);
      // const videoDuration = videoSession ? await videoSession.getDuration() : 0;
      // console.log('~ videoDuration:', videoDuration);

      // const audioInfo = await FFprobeKit.getMediaInformation(audioPath);
      // const audioDuration = await audioInfo.getDuration();
      // console.log('~ audioDuration:', audioDuration);

      // const randomId = generateRandomId(4);
      // const outputPath =
      //   Platform.OS === 'ios' ? `${RNFS.LibraryDirectoryPath}/` : `${RNFS.CachesDirectoryPath}/`;

      // const outputFilePath = `${outputPath}${randomId}${mediaPath?.split('/')?.pop()}`;
      // const command = `-i ${mediaPath} -stream_loop -1 -i ${audioPath} -c:v copy -c:a aac -max_muxing_queue_size 9999 -shortest -fflags +shortest -max_interleave_delta 200M -map 0:v -map 1:a ${outputFilePath}`;

      // console.log('~ command:', command);

      // Execute ffmpeg command
      // const result = await FFmpegKit.execute(command);

      // const resultState = await result.getState();
      // console.log('~ resultState:', resultState);

      // if (resultState === SessionState.COMPLETED) {
      //   console.log('Audio added successfully');
      //   // Handle success
      //   console.log('~ outputFilePath:', outputFilePath);

      //   dispatch(
      //     replaceMoments({
      //       base64: '',
      //       type: 'VIDEO',
      //       localUri: outputFilePath || '',
      //       size: 10,
      //     })
      //   );
      // } else {
      //   console.log('Error adding audio:', result);
      //   Toast.show({
      //     type: 'error',
      //     text1: 'Error',
      //     text2: 'Something went wrong while adding audio',
      //   });
      //   // Handle error
      // }
      setIsLoading(false);
    } catch (error) {
      console.error('Error adding audio to video:', error);
      Alert.alert('Error', 'Failed to add audio to video.');
      setIsLoading(false);
    }
  };

  const compressVideo = async (mediaPath: string, id: string) => {
    try {
      const isVideo = mime.getType(mediaPath)?.toLowerCase()?.includes('video');
      if (!isVideo) return null;

      if (!mediaPath.includes('private')) {
        mediaPath = mediaPath.replace('/var', '/private/var');
      }
      mediaPath = mediaPath.replace('file://', '');

      const outputPath =
        Platform.OS === 'ios' ? `${RNFS.LibraryDirectoryPath}/` : `/storage/emulated/0/Download/`;

      const randomId = generateRandomId(4);
      let outputFilePath = `${outputPath}${randomId}${mediaPath?.split('/')?.pop()}`;

      let command = `-i ${mediaPath} -c:v libx264 -crf 28 -preset ultrafast -c:a aac -b:a 128k -movflags +faststart ${outputFilePath}`;
      command += ' -threads 0';
      dispatch(
        updateProgress({
          id: id,
          progress: 18,
        })
      );

      dispatch(
        updateProgress({
          id: id,
          progress: 20,
        })
      );
      // const result = await FFmpegKit.execute(command);

      // const resultState = await result.getState();
      // console.log('~ resultState:', resultState);
      dispatch(
        updateProgress({
          id: id,
          progress: 45,
        })
      );
      // if (resultState === SessionState.COMPLETED) {
      //   console.log('Video compressed successfully');
      //   console.log('~ outputFilePath:', outputFilePath);
      //   return outputFilePath;
      // } else {
      //   console.log('Error compressing:', result);
      //   return null;
      // }
    } catch (error) {
      console.error('Error compressing video:', error);
      return null;
    }
  };

  const createPost = (filesData) => {
    console.log('🚀 ~ createPost ~ filesData:', filesData);
    
    // Handle errors and inappropriate content
    if (filesData?.status === 400) {
      Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
      dispatch(completeProgress({ id: filesData?.id }));
      return;
    }
    
    if (filesData?.status !== 200 && filesData?.statusCode !== 200) {
      const errorMessage = filesData?.message || 'Something went wrong.';
      Alert.alert('Error', errorMessage);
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
      console.log(responseData, 'responseData')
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
        reqObj.thumbnail = {mediaId:thumbnailId[0], mediaType:'image/png'};
      } else {
        reqObj.thumbnail = {mediaId:thumbnailId, mediaType:'image/png'};
      }
    }
    
    // Add audio if present
    if (recordedUri) {
      reqObj.audio = recordedUri;
    }
    
    console.log('Post creation request:', reqObj);
    
    // Make the API call
    mutateAsync(reqObj)
      .then((data) => {
        console.log('Post created successfully:', data);
        dispatch(completeProgress({ id: filesData?.id }));
        dispatch(saveNewPost(true));
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Post created successfully',
          visibilityTime: 2000,
        });
      })
      .catch((err) => {
        console.log(err, 'errs');
        try {
          const errorMessageObject = JSON.parse(err?.message);
          const errorMessage = errorMessageObject?.message || 'Failed to create post';
          Alert.alert('Error', errorMessage);
        } catch (parseError) {
          Alert.alert('Error', 'Failed to create post');
        }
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
        Toast.show({
          type: 'error',
          text1: 'An upload is already in progress.',
          text2: 'Please wait until it completes before trying again.',
          visibilityTime: 2000,
        });
        setIsLoading(false);
        return;
      }
  
      const mediaUri = moments[0]?.localUri;
      if (!mediaUri) {
        setIsLoading(false);
        return;
      }
  
      // Generate tracking ID
      const trackingId = generateUniqueId();
      
      // Determine if media is video or image
      const isVideo = mime.getType(mediaUri)?.toLowerCase()?.includes('video');
      console.log(isVideo, 'isVideo')
      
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
            (cProgress) => {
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
          
          // Add video
          uploadData.push({
            name: 'media',
            filename: result?.split('/')?.pop(),
            type: mime.getType(result),
            data: RNFetchBlob.wrap(Platform.OS === 'ios' 
              ? result.replace('file://', '').replace('/var', '/private/var')
              : result),
          });
          
          // Add thumbnail
          if (thumbnailResult?.path) {
            uploadData.push({
              name: 'thumbnail',
              filename: thumbnailResult.path?.split('/')?.pop(),
              type: mime.getType(thumbnailResult.path) || 'image/jpeg',
              data: RNFetchBlob.wrap(thumbnailResult.path),
            });
          }
  
          // Call uploadFile function with modified progress callback for continuous progress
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
            storage.getString('accessToken')
          );
        } else {
          // For image posts - simpler process
          const uploadData = [];
          
          // Add image
          uploadData.push({
            name: 'photo',
            filename: mediaUri?.split('/')?.pop(),
            type: mime.getType(mediaUri) || 'image/jpeg',
            data: RNFetchBlob.wrap(Platform.OS === 'ios' 
              ? mediaUri.replace('file://', '').replace('/var', '/private/var')
              : mediaUri),
          });
  
          // Call uploadFile function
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
            storage.getString('accessToken')
          );
        }
      } catch (error) {
        console.error('Media upload error:', error);
        dispatch(completeProgress({ id: trackingId }));
        Toast.show({
          type: 'error',
          text1: 'Upload failed',
          text2: 'There was an error uploading your media.',
          visibilityTime: 2000,
        });
      }
    } catch (error) {
      console.log('makePost error:', error);
      setIsLoading(false);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  };
  const startRecording = async () => {
    // TODO: Implement audio recording with expo-av or another library
    // For now, recording is disabled
    console.warn('Audio recording is currently disabled. Please implement with expo-av or another recording library.');
    // start();
    // Example with expo-av:
    // const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
    // setIsRecording(true);
  };

  const stopRecording = async () => {
    // TODO: Implement stop recording
    console.warn('Audio recording is currently disabled.');
    // stop();
    // setIsRecording(false);
    // Example with expo-av:
    // await recording.stopAndUnloadAsync();
    // const uri = recording.getURI();
    // setRecordedUri(uri);
  };

  const handleAudioPress = () => {
    if (!isRecording) {
      startRecording();
    } else {
      stopRecording();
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
      closeSelectUserSheet();
    }
  }, [selectedUsers]);
  const source = useMemo(() => ({ uri: `file://${moments[0]?.localUri}` }), [moments]);

  const getAllHashTags = async () => {
    try {
      toggleListVisibility('hashtag');
      const response: any = await hashtagApi.getAllHashtags();
      setAllHashtags(
        response?.data?.data?.data ??
          response?.data?.data ??
          response?.data ??
          []
      );
      console.log('🚀 ~ getAllHashTags ~ response:', response);
    } catch (error) {
      console.log('🚀 ~ getAllHashTags ~ error:', error);
    }
  };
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
                    paused={isRecording || isLoading}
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
                    style={{ flex: 1 }}>
                    <View
                      className="w-full px-[13px] absolute bottom-0"
                      style={{ paddingBottom: bottom || 16, paddingTop: bottom || 16 }}>
                      <View
                        className={`w-full ${
                          hashTagOrMention ? 'h-[542px]' : 'min-h-[191px]'
                        } rounded-[20px] bg-white py-[21px] px-[23px] flex-1`}>
                        <TextInput
                          className="bg-white text-black text-[15px] min-h-[63px]"
                          multiline
                          placeholderTextColor="#000"
                          placeholder="Add your text...."
                          value={caption}
                          onChangeText={onChangeHashTag}
                        />
                        <View
                          className={`flex-row items-center gap-[19px] justify-center ${
                            !hashTagOrMention ? 'pt-[39px]' : 'pt-[59px]'
                          }`}>
                          <TouchableOpacity
                            onPress={getAllHashTags}
                            className={`w-[91px] h-[25px] rounded-[5px] p-[3px] ${
                              hashTagOrMention === 'hashtag' ? 'bg-[#000000]' : 'bg-[#585757]'
                            } justify-center items-center`}>
                            <Text className="text-[15px] text-white tracking-[-0.64px]">
                              #hashtags
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => toggleListVisibility('mention')}
                            className={`w-[91px] h-[25px] rounded-[5px] p-[3px] ${
                              hashTagOrMention === 'mention' ? 'bg-[#000000]' : 'bg-[#585757]'
                            } justify-center items-center`}>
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
                                    onPress={() => handleAddHashtag(item?.name)}>
                                    <Text className="text-[#090909] text-[15px]">
                                      {`#${item?.name}`}
                                    </Text>
                                  </TouchableOpacity>
                                )}
                                contentContainerStyle={{ paddingBottom: 25 }}
                              />
                            </View>
                          )}
                          {hashTagOrMention === 'mention' && (
                            <View className="pt-[18.5px] flex-1">
                              <FlatList
                                data={userList}
                                keyExtractor={item => item.id}
                                renderItem={({ item }) => (
                                  <View className="pt-[19.79px]">
                                    <View className="flex-row items-center justify-between">
                                      <View className="flex-row items-center gap-[8.1px]">
                                        <Image
                                          source={{ uri: getImageLink(item?.photo?.mediaId) }}
                                          className="h-[53.98px] w-[53.98px] rounded-full"
                                        />
                                        <View className="gap-[2.7px]">
                                          <Text className="text-[#090909] text-[13.5px]">
                                            {item?.userName}
                                          </Text>
                                          <Text className="text-[#090909] text-[10.8px]">
                                            {`${item?.firstName}`}
                                          </Text>
                                        </View>
                                      </View>
                                      <TouchableOpacity
                                        onPress={() => handleAddMention(item?.userName)}
                                        className="w-[78.79px] h-[29.2px] border border-[#090909] rounded-full items-center justify-center">
                                        <Text className="text-[#090909] text-[10.8px]">
                                          @mention
                                        </Text>
                                      </TouchableOpacity>
                                    </View>
                                  </View>
                                )}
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
    </>
  );
};

export default PostPreviewScreen;
