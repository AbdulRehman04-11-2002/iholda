import { Image, View, FlatList, Dimensions, Text } from 'react-native';
import { useCallback, useEffect, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useAppNavigation } from 'hooks/useAppNavigation';
import { AuthStackParamList } from 'modules/auth/AuthStackNavigator';
import { units, wW } from 'utils/helpers';
import { Audio, AVPlaybackStatus } from 'expo-av';
import AntDesign from '@expo/vector-icons/AntDesign';
// @ts-ignore
import DoubleClick from 'react-native-double-tap';
import Toast from 'react-native-toast-message';

import BorderedText from '../components/BorderedText';
import FeedItemIndex from '../components/FeedItemIndex';

import FeedItemActionBar from './FeedItemActionBar';
import FeedItemDetailsBar from './FeedItemDetailsBar';
import { useMutation, useQuery } from 'react-query';
import Api from 'services/Api';
import Commentsui from './CommentsUi';
import { getAudioLink, getImageLink, getVideoLink } from 'modules/moments/helpers/imageHelpers';
import { useRef, useState } from 'react';
import MomentCameraHeader from 'modules/moments/components/MomentCameraHeader';
import { ResizeMode } from 'expo-av';
import AppVideo from 'components/AppVideo';
import { useSelector } from 'react-redux';
import { userSelector } from 'store/auth/userSelectors';
import VideoPlayer from 'expo-video-player';
import { text } from 'theme/text';
import socketService from 'services/Socket';
import { Comment } from '../types/feedTypes';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import { restaurantReviewSelector } from 'store/restaurant/restaurantSlice';

const LETTERS = [
  'a',
  'b',
  'c',
  'd',
  'e',
  'f',
  'g',
  'h',
  'i',
  'j',
  'k',
  'l',
  'm',
  'n',
  'o',
  'p',
  'q',
  'r',
  's',
  't',
  'u',
  'v',
  'w',
  'x',
  'y',
  'z',
];

interface Props {
  image: string;
  username1?: string;
  username2?: string;
  userpic1?: any;
  useTabHeight?: boolean;
  userpic2?: any;
  caption: string;
  subText: string;
  id: string;
  likes: number;
  comments: number;
  media: {
    mediaId: string;
    mediaType: 'video' | 'image';
  }[];
  gotoDetailOnPress?: boolean;
  data?: any;
  canGoBack?: () => boolean;
  username?: string;
  bookmarks: number;
  shares: number;
  userId1: string;
  userId2: string;
  onPressLike: (index: number) => void;
  index: number;
  currentIndex: number;
  isFocused: boolean;
  audio?: string;
  users: any;
  postId: string;
  quizzData: any;
  alldata: any;
  setPostId: any;
}

const FeedItem = ({
  username,
  image,
  username1,
  username2,
  userpic1,
  userpic2,
  caption,
  subText,
  id,
  likes,
  comments,
  media,
  useTabHeight = true,
  gotoDetailOnPress = false,
  data,
  canGoBack = () => false,
  bookmarks,
  shares,
  userId1,
  userId2,
  onPressLike,
  index,
  currentIndex,
  isFocused,
  audio,
  users,
  postId,
  quizzData,
  alldata,
  setPostId,
}: Props) => {
  // console.log('🚀 ~ file: FeedItem.tsx:98 ~ index:', index);
  // console.log('🚀 ~ file: FeedItem.tsx:98 ~ currentIndex:', currentIndex);

  const { top } = useSafeAreaInsets();
  const { mutate } = useMutation(Api.sharePost);
  const { user } = useSelector(userSelector);
  const { rating } = useSelector(restaurantReviewSelector);
  const [liked, setLiked] = useState<boolean>(data?.likes?.includes(user?._id));
  const [bookmarked, setBookmarked] = useState<boolean>(data?.bookmarked ?? false);
  const [commentData, setCommentData] = useState<Comment[]>([]);
  const { mutate: bookmark } = useMutation(Api.bookMarkPost);
  const { mutate: likePost } = useMutation(Api.likeUnlikePost);
  const [commentModal, setCommentModal] = useState(false);
  const [activeIndex0, setActiveIndex0] = useState(0);
  const [activeQuizQestion, setActiveQuizQestion] = useState(0);
  const activeQuizQestionRef = useRef(activeQuizQestion);
  activeQuizQestionRef.current = activeQuizQestion;

  const [showQuizAnswer, setShowQuizAnswer] = useState(false);

  const inervals = data?.userQuiz?.selectedQuestions
    ? data?.userQuiz?.selectedQuestions?.map((e: any) => e.interval)
    : [];

  // const [quizQuestionIntervalID, setQuizQuestionIntervalID] = useState<NodeJS.Timeout>();
  const incrementNumber = () => {
    // console.log('🚀 ~ incrementNumber ~ activeQuizQestion:', activeQuizQestion);
    if (quizzData) {
      // if (activeQuizQestion === quizzData[activeQuizQestionRef.current]?.options?.length - 1)
      //   setActiveQuizQestion(0);
      // else
      setActiveQuizQestion(prevNumber =>
        prevNumber === quizzData?.length - 1 ? 0 : prevNumber + 1,
      );
    }
  };

  // useEffect(() => {
  //   // Function to increment the number

  //   // Set up an interval to call incrementNumber every 2 seconds
  //   const intervalId = setInterval(incrementNumber, 2000);
  //   // setQuizQuestionIntervalID(intervalId);

  //   // Cleanup the interval when the component is unmounted
  //   return () => clearInterval(intervalId);
  // }, []);

  const { data: commentsData } = useQuery(`postComments-${postId}`, () =>
    Api.getPostComments(postId),
  );

  const [commenstCount, setCommentsCount] = useState<number>(0);

  // useEffect(() => {
  //   if (commentsData) setCommentsCount(commentsData?.data?.commentsData?.result?.length ?? 0);
  // }, [commentsData]);
  const incrementCommentsCount = () => null;
  // console.log("🚀 ~ commentsData:", commentsData?.data.commentsData.result)

  const indexRef = useRef(index);
  indexRef.current = index;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const isFocusedRef = useRef(isFocused);
  isFocusedRef.current = isFocused;

  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  // const sound = new Audio.Sound();
  const sound = useRef(new Audio.Sound()); // Initialize the sound variable

  const processedTimestamps = useRef(new Set());

  // Stop the current audio when the component unmounts or when the currentIndex changes
  async function unloadAudio() {
    try {
      if (!audio) return;

      if (sound.current && sound.current._loaded) {
        // console.log('🚀 ~ current index:', currentIndex);
        // console.log('🚀 ~ pausing index:', index);
        // console.log('🚀 ~ pausing audio:', audio);
        // console.log('');

        await sound.current.stopAsync();
      }
    } catch (error) {
      console.log('🚀 ~ unloadAudio ~ error:', error);
    }
  }

  async function playAudio() {
    try {
      if (!audio) return;

      const isAudiLoaded = sound.current._loaded;

      // if (sound.current._loaded) return await sound.current.playAsync();

      if (isFocused && isAudiLoaded) {
        await sound.current.playAsync();
      }
    } catch (error) {
      console.error('Error loading audio:', error);
    }
  }

  function onAudioPlaybackStatusUpdate(status: AVPlaybackStatus) {
    // status.isLoaded
    if (!isFocusedRef.current || currentIndexRef.current !== indexRef.current) unloadAudio();
    else if (status.isLoaded) playAudio();
  }

  // Load and play audio when the component mounts or when the index changes
  async function loadAudio() {
    try {
      if (!audio) return;

      const isAudiLoaded = sound.current._loaded;
      if (isAudiLoaded) return;

      await sound.current.loadAsync(
        {
          uri: getAudioLink(audio),
        },
        {
          isLooping: true,
          shouldPlay: currentIndexRef.current === indexRef.current,
        },
      );

      sound.current.setOnPlaybackStatusUpdate(onAudioPlaybackStatusUpdate);
    } catch (error) {
      console.error('Error loading audio:', error);
    }
  }

  useEffect(() => {
    // Load and unload audio based on currentIndex and index
    // console.log('🚀 ~ current index:', currentIndex);
    // console.log('🚀 ~ item index:', index);
    // let intervalId;

    if (index < currentIndex + 3) {
      loadAudio();
    }
    console.log('🚀 ~ useEffect ~ post num:', index + 1);
    console.log('🚀 ~ useEffect ~ currentIndex:', currentIndex);
    console.log('🚀 ~ useEffect ~ index:', index);

    // if (currentIndex === index) {
    //   // intervalId = setInterval(incrementNumber, 2000);
    //   playAudio();
    // } else {
    //   unloadAudio();
    //   // clearInterval(intervalId);
    // }

    // if (isFocused) {
    //   intervalId = setInterval(incrementNumber, 3000);
    // } else {
    //   clearInterval(intervalId);
    // }

    // setQuizQuestionIntervalID(intervalId);
  }, [currentIndex, isFocused, alldata]);

  const checkVisible = (isVisible: boolean) => {
    console.log(`🚀 ~ index: ${index} ~ isVisible:`, isVisible);
  };

  useEffect(() => {
    socketService.on(`newComment/${postId}`, data => {
      console.log('🚀 newComment ~ data:', data);
      setCommentData(data?.commentsData?.result?.reverse());
    });
  }, []);

  return (
    <>
      <View style={{ flex: 1 }}>
        {canGoBack() && username !== undefined && (
          <MomentCameraHeader goBack={goBack} matchedUserUsername={username} />
        )}
        <View
          className="absolute z-40 flex-row space-x-2 self-center items-center"
          style={{ paddingTop: top + (canGoBack() ? 50 : 0) }}>
          <FeedItemIndex indexCount={media.length} activeIndex={activeIndex0} />
        </View>
        <View
          className="absolute z-20 flex-row self-center items-center right-10"
          style={{ top: units.vh * 20 }}>
          <BorderedText size={50}>{activeIndex0 + 1}</BorderedText>
        </View>

        {media.length === 0 ? (
          <Image
            resizeMode="cover"
            className="w-full h-full"
            source={{
              uri: 'https://static.vecteezy.com/system/resources/thumbnails/006/299/377/original/free-download-raining-stock-clip-free-video.jpg',
            }}
          />
        ) : (
          <View className="flex-1 h-full">
            <FlatList
              data={media}
              keyExtractor={(_, i) => i.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={ev => {
                setActiveIndex0(
                  Math.round(ev.nativeEvent.contentOffset.x / Dimensions.get('screen').width),
                );
              }}
              renderItem={({ item, index }) => {
                // console.log('🚀 ~ file: FeedItem.tsx:191 ~ item:', item);
                // const videoLink = getVideoLink(item.mediaId);
                return (
                  <DoubleClick
                    singleTap={() => {
                      // console.log("single tap");
                      console.log('Pressed');
                      !gotoDetailOnPress ? null : navigate('FeedDetailView', { item: users });
                    }}
                    doubleTap={() => {
                      console.log('double tap');
                      likePost(
                        { postId: id },
                        {
                          onSuccess(data) {
                            if (onPressLike) onPressLike(indexRef.current);
                            setLiked(prev => !prev);
                          },
                        },
                      );
                    }}
                    delay={200}>
                    <>
                      {item.mediaType.includes('video') ? (
                        <VideoPlayer
                          videoProps={{
                            isLooping: true,
                            shouldPlay:
                              isFocused &&
                              indexRef.current === currentIndex &&
                              activeIndex0 === index,
                            resizeMode: ResizeMode.COVER,
                            source: {
                              uri: getVideoLink(item.mediaId),
                            },
                          }}
                          errorCallback={err => {
                            console.log('🚀 ~ file: FeedItem.tsx:217 ~ err:', err);
                          }}
                          playbackCallback={(s: any) => {
                            if (s?.isPlaying) {
                              const timestampInSec = Math.round(
                                s?.positionMillis / 1000,
                              ).toString();
                              // console.log(indexRef.current + ' video status', timestampInSec);

                              if (timestampInSec == '0') {
                                processedTimestamps.current.clear();
                              }

                              if (
                                inervals.includes(timestampInSec) &&
                                !processedTimestamps.current.has(timestampInSec)
                              ) {
                                setShowQuizAnswer(true);

                                setTimeout(() => {
                                  setShowQuizAnswer(false);
                                  incrementNumber();
                                }, 1000);

                                processedTimestamps.current.add(timestampInSec);
                              }
                            }
                          }}
                        />
                      ) : (
                        <Image
                          resizeMode="cover"
                          // className="h-full w-full"
                          style={{
                            width: canGoBack() ? wW - 10 : wW,
                            height: Dimensions.get('screen').height,
                            // marginTop: 10
                          }}
                          source={{
                            uri: getImageLink(item.mediaId),
                          }}
                        />
                      )}
                    </>
                  </DoubleClick>
                );
              }}
            />
          </View>
        )}

        {quizzData ? (
          <>
            <View
              style={{
                position: 'absolute',
                width: '100%',
                top: 100,
                paddingHorizontal: 20,
              }}>
              <View
                style={{
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  width: '100%',
                  padding: 25,
                }}>
                <Text className={text({ type: 'b28', class: 'text-white text-center' })}>
                  Question {activeQuizQestion + 1 + '/' + quizzData?.length}
                </Text>
                <Text className={text({ type: 'r16', class: 'text-white pt-5' })}>
                  {quizzData[activeQuizQestion]?.questionText}
                </Text>
              </View>
            </View>
            <View
              style={{
                backgroundColor: 'rgba(0,0,0,0.3)',
                position: 'absolute',
                width: '100%',
                bottom: 185,
                // padding: 25,
              }}>
              <View className="flex-row flex-wrap pr-[30px]">
                {quizzData[activeQuizQestion]?.options.map((q: any, i: number) => {
                  const selectedOption = quizzData[activeQuizQestion]?.selectedOption;
                  return (
                    <View
                      key={i}
                      style={{
                        width: '50%',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 10,
                        marginTop: 5,
                      }}>
                      <Text className={text({ type: 'r14', class: 'text-white uppercase' })}>
                        {LETTERS[i]}
                      </Text>
                      <View
                        className="rounded-[10px] justify-center items-center border-white border py-3 px-5 min-w-[100px]"
                        style={{
                          backgroundColor: !showQuizAnswer
                            ? '#5A5858'
                            : !selectedOption?.isCorrect && selectedOption?._id === q?._id
                              ? '#FF0200'
                              : q?.isCorrect
                                ? '#00CC2C'
                                : '#5A5858',
                        }}>
                        <Text className={text({ type: 'r12', class: 'text-white' })}>
                          {q?.optionText}
                        </Text>
                      </View>
                    </View>
                  );
                })}

                {showQuizAnswer && (
                  <AntDesign
                    name={
                      quizzData[activeQuizQestion]?.selectedOption?.isCorrect ? 'check' : 'close'
                    }
                    size={35}
                    color={
                      quizzData[activeQuizQestion]?.selectedOption?.isCorrect
                        ? '#00CC2C'
                        : '#EE0E0D'
                    }
                    style={{ position: 'absolute', right: 30, top: 12 }}
                  />
                )}
              </View>
            </View>
          </>
        ) : null}

        <Commentsui
          incrementCommentsCount={incrementCommentsCount}
          postId={postId}
          likes={likes}
          useTabHeight={useTabHeight}
          visible={commentModal}
          setVisible={() => setCommentModal(prev => !prev)}
          comments={commentsData?.data.commentsData.result ?? null}
          data={commentData}
          setData={setCommentData}
        />
        <FeedItemDetailsBar
          users={users}
          userId1={userId1}
          userId2={userId2}
          navigate={navigate}
          rating={rating}
          paddingBottom={canGoBack() ? 30 : 12}
          userFirst={{
            emotion: '😄',
            username: username1 || '@userFirst',
            avatar: userpic1 || null,
          }}
          userSecond={{
            emotion: '😍',
            username: username2 || '',
            avatar: userpic2 || null,
          }}
          subText={subText}
          caption={caption}
        />
        <FeedItemActionBar
          liked={liked}
          bookmarked={bookmarked}
          bookmarks={bookmarks}
          shares={shares}
          likes={likes}
          rating={rating}
          comments={commentData?.length}
          onPressLike={() => {
            likePost(
              { postId: id },
              {
                onSuccess(data) {
                  // likes++;
                  if (onPressLike) onPressLike(index);
                  setLiked(prev => !prev);
                  // ToastAndroid.showWithGravity(
                  //   'Post bookmarked',
                  //   ToastAndroid.SHORT,
                  //   ToastAndroid.CENTER,
                  // );
                },
              },
            );
          }}
          onPressShare={() => {
            setPostId(id);
            // onPenSheet()
            // mutate(
            //   { postId: id },
            //   {
            //     onSuccess(data) {
            //       // ToastAndroid.showWithGravity(
            //       //   'Post shared',
            //       //   ToastAndroid.SHORT,
            //       //   ToastAndroid.CENTER,
            //       // );
            //       Toast.show({
            //         type: 'success',
            //         text1: 'Post shared',
            //       });
            //     },
            //   },
            // );
          }}
          onPressComment={() => setCommentModal(prev => !prev)}
          onPressBookmark={() =>
            bookmark(
              { postId: id },
              {
                onSuccess(data) {
                  // ToastAndroid.showWithGravity(
                  //   'Post bookmarked',
                  //   ToastAndroid.SHORT,
                  //   ToastAndroid.CENTER,
                  // );
                  if (onPressLike) onPressLike(index);
                  setBookmarked(prev => !prev);
                },
              },
            )
          }
        />
      </View>
    </>
  );
};

export default FeedItem;
