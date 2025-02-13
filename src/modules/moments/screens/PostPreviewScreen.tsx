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
import { FFmpegKit, FFprobeKit, SessionState } from 'ffmpeg-kit-react-native';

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
import { useMutation } from 'react-query';
import Api from '../../../services/Api';
import { TEXT_POST_COLOR } from '../constants';
import Toast from 'react-native-toast-message';
import Video, { ResizeMode } from 'react-native-video';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';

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
import { storage } from '../../../../App';
import { saveNewPost } from '../../../store/uiSlice';
import { getImageLink } from '../helpers/imageHelpers';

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

  const onChangeHashTag = async (inputText: any) => {
    setCaption(inputText);

    // Extract the last hashtag
    const words = inputText.split(' ');
    const lastWord = words[words.length - 1];
    const secondLastWord = words[words.length - 2];

    const hashtags = words
      .filter((word: any) => word.startsWith('#'))
      .map((word: any) => {
        // Remove special characters at the end
        return word.replace(/[^a-zA-Z0-9#]/g, '');
      });

    // Combine hashtags into a single string separated by spaces (or use an array if you prefer)
    const combinedHashTags = hashtags.join(' ');

    // Update the state with the combined hashtags
    setCaptionData(combinedHashTags);

    if (lastWord.startsWith('@') && endsWithSpecialCharacter(lastWord)) {
      toggleListVisibility('mention');
    }

    if (lastWord.startsWith('#') && endsWithSpecialCharacter(lastWord)) {
      console.log('🚀 ~ onChangeHashTag ~ lastWord:', lastWord);
      toggleListVisibility('hashtag');
      const name = lastWord.slice(1, -1);
      console.log('🚀 ~ onChangeHashTag ~ sliceLastword:', name);
      try {
        const response: any = await Api.getHashTags({ name });
        console.log('🚀 ~ onChangeHashTag ~ response:', response);
      } catch (error: any) {
        const parsedError = JSON.parse(error?.message || '');
        const message = parsedError.message;
        if (message === 'Hashtag not found') {
          console.log('Hashtag not found');
          const createResposne = await Api.createHashtag({ name });
          console.log('🚀 ~ onChangeHashTag ~ createResposne:', createResposne);
        }
      }
    } else if (secondLastWord.startsWith('#')) {
      if (lastWord === ' ' || lastWord === '') {
        toggleListVisibility('hashtag');

        const name = secondLastWord.slice(1);
        console.log('🚀 ~ onChangeHashTag ~ secondLastWord:', name);
        try {
          const response: any = await Api.getHashTags({ name });
          console.log('🚀 ~ onChangeHashTag ~ response:', response);
        } catch (error: any) {
          const parsedError = JSON.parse(error?.message || '');
          const message = parsedError.message;
          if (message === 'Hashtag not found') {
            console.log('Hashtag not found');
            const createResposne = await Api.createHashtag({ name });
            console.log('🚀 ~ onChangeHashTag ~ createResposne:', createResposne);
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

  useEffect(() => {
    getAllFoolowers();
  }, []);

  const getAllFoolowers = async () => {
    try {
      const response: any = await Api.getFollowers(user?._id);
      setUserList(response?.data.data);
      console.log('🚀 ~ getAllFoolowers ~ response:', response?.data.data);
    } catch (error) {
      console.log('🚀 ~ getAllFoolowers ~ error:', error);
    }
  };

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
    headers,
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
      const result = await FFmpegKit.execute(command);

      const resultState = await result.getState();
      console.log('~ resultState:', resultState);

      resetStopWatch();

      if (resultState === SessionState.COMPLETED) {
        console.log('Audio added successfully');
        // Handle success
        console.log('~ outputFilePath:', outputFilePath);

        return outputFilePath;
      } else {
        console.log('Error adding audio:', result);

        // Handle error
      }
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
      if (isVideo) videoSession = await FFprobeKit.getMediaInformation(mediaPath);
      const videoDuration = videoSession ? await videoSession.getDuration() : 0;
      console.log('~ videoDuration:', videoDuration);

      const audioInfo = await FFprobeKit.getMediaInformation(audioPath);
      const audioDuration = await audioInfo.getDuration();
      console.log('~ audioDuration:', audioDuration);

      const randomId = generateRandomId(4);
      const outputPath =
        Platform.OS === 'ios' ? `${RNFS.LibraryDirectoryPath}/` : `${RNFS.CachesDirectoryPath}/`;

      const outputFilePath = `${outputPath}${randomId}${mediaPath?.split('/')?.pop()}`;
      const command = `-i ${mediaPath} -stream_loop -1 -i ${audioPath} -c:v copy -c:a aac -max_muxing_queue_size 9999 -shortest -fflags +shortest -max_interleave_delta 200M -map 0:v -map 1:a ${outputFilePath}`;

      console.log('~ command:', command);

      // Execute ffmpeg command
      const result = await FFmpegKit.execute(command);

      const resultState = await result.getState();
      console.log('~ resultState:', resultState);

      if (resultState === SessionState.COMPLETED) {
        console.log('Audio added successfully');
        // Handle success
        console.log('~ outputFilePath:', outputFilePath);

        dispatch(
          replaceMoments({
            base64: '',
            type: 'VIDEO',
            localUri: outputFilePath || '',
            size: 10,
          })
        );
      } else {
        console.log('Error adding audio:', result);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Something went wrong while adding audio',
        });
        // Handle error
      }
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
      const result = await FFmpegKit.execute(command);

      const resultState = await result.getState();
      console.log('~ resultState:', resultState);
      dispatch(
        updateProgress({
          id: id,
          progress: 45,
        })
      );
      if (resultState === SessionState.COMPLETED) {
        console.log('Video compressed successfully');
        console.log('~ outputFilePath:', outputFilePath);
        return outputFilePath;
      } else {
        console.log('Error compressing:', result);
        return null;
      }
    } catch (error) {
      console.error('Error compressing video:', error);
      return null;
    }
  };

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
        console.log('🚀 ~ postData70 ~ data:', JSON.stringify(data, null, 2));

        const responseData = data.data.post;

        const transformedPost = {
          _id: responseData._id,
          audio: responseData.audio,
          bookMarkedUsers: responseData.bookMarkedUsers || [],
          bookmarkCount: responseData.bookmarkCount || 0,
          commentCount: responseData.comments?.length || 0,
          commentedUsers: responseData.commentedUsers || [],
          comments: responseData.comments || [],
          compositeScore: null,
          createdAt: responseData.createdAt,
          downloadedBy: responseData.downloadedBy || [],
          hexCode: responseData.hexCode,
          isBookmarked: false,
          isCommented: false,
          isDeleted: responseData.isDeleted,
          isLiked: false,
          isUploaded: responseData.isUploaded,
          likeCount: 0,
          media: responseData.media,
          mediaType: responseData.mediaType,
          met: responseData.met,
          metUsers: responseData.metUsers,
          rating: responseData.rating,
          reportedUsers: responseData.reportedUsers || [],
          shareCount: responseData.shareCount || 0,
          sharedBy: responseData.sharedBy,
          sharedPost: responseData.sharedPost,
          subText: responseData.subText,
          taggedUsers: responseData.taggedUsers || [],
          text: responseData.text,
          thumbnail: responseData.thumbnail,
          updatedAt: responseData.updatedAt,
          user: {
            _id: user._id,
            userName: user.userName,
            firstName: user.firstName,
            lastName: user.lastName || 'null',
            photo: user.photo,
            location: {
              type: 'Point',
              coordinates: user.location?.coordinates || [],
            },
            deactivated: user.deactivated,
            isDeleted: user.isDeleted,
          },
          userQuiz: responseData.userQuiz,
          viewCount: responseData.viewCount,
          visibility: responseData.visibility,
        };

        dispatch(completeProgress({ id: filesData?.id }));
        dispatch(saveNewPost(transformedPost));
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
          // const result = await VideCompressor.compress(mediaUri, {}, cProgress =>
          //   console.log('progressPercentage:', cProgress * 100)
          // );
          // const result = 'file://'+mediaUri;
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
          const result = await compressVideo(mediaUri, id);
          // console.log('🚀 ~ makePost ~ result:', result);
          let newVideoUri = result ? 'file://' + result : mediaUri;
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
            url: newVideoUri,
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

      console.log('🚀 ~ makePost ~ thumbnailObject:', thumbnailObject);

      const media: any = imageObject?.uri ? imageObject : videoObject;
      console.log('🚀 ~ makePost ~ media:', media);
      const uploadData = [
        {
          name: 'media',
          filename: media?.name,
          type: media?.type,
          data: media?.uri,
          id,
        },
      ];

      if (thumbnailObject?.uri) {
        uploadData.push({
          name: 'thumbnail',
          filename: thumbnailObject.name,
          type: thumbnailObject.type,
          data: thumbnailObject.uri,
          id,
        });
      }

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
    // resetStopWatch();
    start();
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
    stop();
    setIsRecording(false);

    const audioToAdd = result?.replace('file:////', 'file:///');

    addAudioToVideo2(moments[0]?.localUri, audioToAdd);

    setRecordedUri(result);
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
      const response: any = await Api.getAllHashtags();
      setAllHashtags(response?.data.data);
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
