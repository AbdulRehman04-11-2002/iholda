import { Image, View, FlatList, Dimensions, Text, AppState } from 'react-native';
import { useCallback, useEffect, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { units, wW } from '../../../utils/helpers';
import AntDesign from 'react-native-vector-icons/AntDesign';
// @ts-ignore
import BorderedText from '../components/BorderedText';
import FeedItemIndex from '../components/FeedItemIndex';

import FeedItemActionBar from './FeedItemActionBar';
import FeedItemDetailsBar from './FeedItemDetailsBar';
import { useMutation, useQuery } from 'react-query';
import Api from '../../../services/Api';
import Commentsui from './CommentsUi';
import {
  getAudioLink,
  getImageLink,
  getVideoLink,
} from '../../../modules/moments/helpers/imageHelpers';
import { useRef, useState } from 'react';
import MomentCameraHeader from '../../../modules/moments/components/MomentCameraHeader';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { text } from '../../../theme/text';
import socketService from '../../../services/Socket';
import { Comment } from '../types/feedTypes';
import { restaurantReviewSelector } from '../../../store/restaurant/restaurantSlice';
import { Pressable } from 'react-native';
import Video from 'react-native-video';
import AudioRecorderPlayer, { PlayBackType } from 'react-native-audio-recorder-player';
import React from 'react';
import ImageWithLoader from '../../../components/Image';

const audioRecorderPlayer = new AudioRecorderPlayer();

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

const sampleImage =
  'https://static.vecteezy.com/system/resources/thumbnails/006/299/377/original/free-download-raining-stock-clip-free-video.jpg';

interface Props {
  image: string;
  username1?: string;
  username2?: string;
  userpic1?: any;
  showCrossIcon?: any;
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
  canGoBack?: () => boolean | number;
  onPressPostOpts: (id: string, id1: any, id2: any, createdBy: boolean, metId?: string) => void;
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
  metCount: any;
  isMet: any;
  createdByMe: boolean;
  ratingData: any;
  dispatch: any;

}

let timer: any = null;
const TIMEOUT = 500;
const debounce = (onSingle: any, onDouble: any) => {
  if (timer) {
    clearTimeout(timer);
    timer = null;
    onDouble();
  } else {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      onSingle();
    }, TIMEOUT);
  }
};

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
  createdByMe,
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
  metCount,
  isMet,
  onPressPostOpts,
  showCrossIcon,
  ratingData,
  dispatch
}: Props) => {
  // console.log(users, 'users oihefoihohfogof');
  // console.log('🚀 ~ file: FeedItem.tsx:98 ~ index:', index);
  // console.log('🚀 ~ file: FeedItem.tsx:98 ~ currentIndex:', currentIndex);
  const sound = useRef(audioRecorderPlayer);
  // const { top } = useSafeAreaInsets();
  // const { mutate } = useMutation(Api.sharePost);
  const { user } = useSelector(userSelector);
  const { rating } = useSelector(restaurantReviewSelector);
  const [liked, setLiked] = useState<boolean>(data?.likes?.includes(user?._id));
  // console.log('🚀 ~ user:', user?._id);
  // console.log('🚀 ~ data?.likes:', data?.likes);
  // console.log('🚀 ~ liked:', liked);
  const [bookmarked, setBookmarked] = useState<boolean>(data?.bookmarked ?? false);
  const [commentData, setCommentData] = useState<Comment[]>([]);
  const [commentModal, setCommentModal] = useState(false);
  const [activeIndex0, setActiveIndex0] = useState(0);
  const [likesCount, setLikesCount] = useState(0);
  const [bookmarksCount, setBookmarksCount] = useState(bookmarks);

  const [videoPaused, setVideoPaused] = useState(false);
  const videoPausedRef = useRef(videoPaused);
  videoPausedRef.current = videoPaused;

  // const [activeQuizQestion, setActiveQuizQestion] = useState(0);
  // const activeQuizQestionRef = useRef(activeQuizQestion);
  // activeQuizQestionRef.current = activeQuizQestion;

  // const [showQuizAnswer, setShowQuizAnswer] = useState(false);

  const [isVideoPlaying, seIsVideoPlaying] = useState(false);
  const isVideoPlayingRef = useRef(isVideoPlaying);
  isVideoPlayingRef.current = isVideoPlaying;

  const { mutate: bookmark } = useMutation(Api.bookMarkPost);
  const { mutate: likePost } = useMutation(Api.likeUnlikePost);

  // const inervals = data?.userQuiz?.selectedQuestions
  //   ? data?.userQuiz?.selectedQuestions?.map((e: any) => e.interval)
  //   : [];

  // const incrementNumber = () => {
  //   if (quizzData) {
  //     setActiveQuizQestion(prevNumber =>
  //       prevNumber === quizzData?.length - 1 ? 0 : prevNumber + 1
  //     );
  //   }
  // };

  const { data: commentsData } = useQuery(`postComments-${postId}`, () =>
    Api.getPostComments(postId)
  );

  // const [commenstCount, setCommentsCount] = useState<number>(0);

  const incrementCommentsCount = () => null;

  const indexRef = useRef(index);
  indexRef.current = index;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const isFocusedRef = useRef(isFocused);
  isFocusedRef.current = isFocused;

  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();

  useEffect(() => {
    if (user) {
      setLiked(data?.likes?.includes(user?._id));
      setLikesCount(data?.likes?.length);
    }
  }, [data?.likes, user]);

  // const processedTimestamps = useRef(new Set());
  const startPlayback = async () => {
    await audioRecorderPlayer.startPlayer(getAudioLink(audio));
    // console.log('Audio playback started');
  };

  const stopAudio = async () => {
    try {
      await sound.current.stopPlayer();
      sound.current.removePlayBackListener();
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  };

  const onPlayBack = async (e: PlayBackType) => {
    // if (indexRef.current === 0) console.log('🚀 ~ onPlayBack ~ e:', e);
    if (!isFocusedRef.current || currentIndexRef.current !== indexRef.current) {
      stopAudio();
    } else if (!videoPausedRef.current) playAudio();

    if (e.currentPosition !== e.duration) return;

    // console.log('Reached the end of the audio, restarting...');
    await sound.current.stopPlayer();
    await startPlayback();
  };

  const playAudio = async () => {
    if (!audio || !isFocused) return;

    try {
      // console.log('Starting audio playback...');
      await startPlayback();
      audioRecorderPlayer.addPlayBackListener(onPlayBack);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'background' || status === 'inactive') {
        stopAudio();
      } else if (isFocusedRef.current) playAudio();
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // useEffect(() => {
  //   if (isFocused && currentIndex === index) {
  //     playAudio();
  //   }
  //   // else {
  //   //   stopAudio();
  //   // }
  //   // return () => {
  //   //   stopAudio();
  //   // };
  // }, [isFocused, currentIndex]);

  const checkVisible = (isVisible: boolean) => {
    console.log(`🚀 ~ index: ${index} ~ isVisible:`, isVisible);
  };

  useEffect(() => {
    socketService.on(`newComment/${postId}`, data => {
      console.log('🚀 newComment ~ data:', data);
      setCommentData(data?.commentsData?.result?.reverse());
    });
  }, []);

  const onSingleTap = () =>
    !gotoDetailOnPress ? null : navigate('FeedDetailView', { item: users });
  const onDoubleTap = () =>
    likePost(
      { postId: id },
      {
        onSuccess() {
          setLikesCount(prev => (liked ? prev - 1 : prev + 1));

          setLiked(prev => !prev);
        },
      }
    );

  const onVideoSingleTap = () => {
    setVideoPaused(prev => !prev);
    if (videoPausedRef.current) stopAudio();
    else playAudio();
  };
  const onPress = (video: boolean) => {
    const singlePress = video ? onVideoSingleTap : onSingleTap;

    debounce(singlePress, onDoubleTap);
  };

  return (
    <>
      <View style={{ width: '100%', height: '100%' }}>
        {canGoBack() && username !== undefined && (
          <MomentCameraHeader
            showCrossIcon={showCrossIcon}
            goBack={goBack}
            matchedUserUsername={isMet ? username : undefined}
          />
        )}
        <View
          className="flex-row space-x-2 self-center items-center absolute top-4 z-[99999999]"
          // style={{paddingTop: 20}}
        >
          <FeedItemIndex indexCount={media.length} activeIndex={activeIndex0} />
        </View>
        {metCount ? (
          <View
            className="absolute z-20 flex-row self-center items-center right-10"
            style={{ top: units.vh * 20 }}>
            <BorderedText size={50}>{metCount}</BorderedText>
          </View>
        ) : null}

        {media.length === 0 ? (
          <Image
            resizeMode="cover"
            className="w-full h-full"
            source={{
              uri: sampleImage,
            }}
          />
        ) : (
          <View className="h-full ">
            <FlatList
              data={media}
              keyExtractor={(_, i) => i.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={ev => {
                setActiveIndex0(
                  Math.round(ev.nativeEvent.contentOffset.x / Dimensions.get('screen').width)
                );
              }}
              // contentContainerStyle={{ borderWidth: 4, borderColor: 'blue' }}
              // style={{
              //   borderWidth:2,
              //   borderColor:"blue"
              // }}
              renderItem={({ item, index }) => {
                // console.log('🚀 ~ file: FeedItem.tsx:191 ~ item:', item);
                // const videoLink = getVideoLink(item.mediaId);
                return (
                  <Pressable
                    style={{
                      // flex: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                      // width: '100%',

                      // borderWidth: 2,
                      // borderColor:"white",
                      width: canGoBack() ? wW - 22 : wW,
                      height: '100%',
                    }}
                    onPress={() => onPress(item.mediaType.includes('video'))}>
                    {item.mediaType.includes('video') ? (
                      <Video
                        source={{ uri: getVideoLink(item.mediaId) }}
                        // @ts-ignore
                        style={{
                          width: '100%',
                          height: '100%',
                        }}
                        resizeMode="cover"
                        repeat={true}
                        playWhenInactive
                        // paused={!isFocused || currentIndex !== index}
                        paused={
                          !isFocused ||
                          indexRef.current !== currentIndex ||
                          activeIndex0 !== index ||
                          videoPaused
                        }
                        onLoad={playAudio}
                        // onPlaybackStateChanged={s => {
                        //   if (s?.isPlaying) {
                        //     if (!isVideoPlayingRef.current) seIsVideoPlaying(true);

                        //     // const timestampInSec = Math.round(s?.positionMillis / 1000).toString();
                        //     // if (timestampInSec == '0') {
                        //     //   processedTimestamps.current.clear();
                        //     // }
                        //     // if (
                        //     //   inervals.includes(timestampInSec) &&
                        //     //   !processedTimestamps.current.has(timestampInSec)
                        //     // ) {
                        //     //   setShowQuizAnswer(true);

                        //     //   setTimeout(() => {
                        //     //     setShowQuizAnswer(false);
                        //     //     incrementNumber();
                        //     //   }, 1000);

                        //     //   processedTimestamps.current.add(timestampInSec);
                        //     // }
                        //   } else {
                        //     if (isVideoPlayingRef.current) seIsVideoPlaying(false);
                        //     stopAudio();
                        //   }
                        // }}
                      />
                    ) : (
                      <ImageWithLoader
                        onImageLoaded={() => {
                          // console.log('🚀 ~ current:', videoPausedRef.current);
                          playAudio();
                        }}
                        resizeMode="cover"
                        poo
                        style={{
                          width: '100%',
                          height: Dimensions.get('screen').height,
                          // marginLeft: -3,
                        }}
                        source={{
                          uri: getImageLink(item.mediaId),
                        }}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        )}

        {/* {quizzData ? (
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
                <Text
                  className={text({
                    type: 'b28',
                    class: 'text-white text-center',
                  })}>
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
                      <Text
                        className={text({
                          type: 'r14',
                          class: 'text-white uppercase',
                        })}>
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
                        <Text
                          className={text({
                            type: 'r12',
                            class: 'text-white',
                          })}>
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
        ) : null} */}

        <Commentsui
          incrementCommentsCount={incrementCommentsCount}
          postId={postId}
          likes={likesCount}
          useTabHeight={useTabHeight}
          visible={commentModal}
          setVisible={() => setCommentModal(prev => !prev)}
          comments={commentsData?.data.commentsData.result ?? null}
          data={commentData}
          setData={setCommentData}
        />
        <FeedItemDetailsBar
          users={users}
          dispatch={dispatch}
          userId1={userId1}
          userId2={userId2}
          navigate={navigate}
          rating={ratingData?.star ?ratingData?.star: rating}
          restaurantData={ratingData?.to}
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
          bookmarks={bookmarksCount}
          shares={shares}
          likes={likesCount}
          rating={ratingData?.star ?ratingData?.star: rating}
          comments={commentData?.length}
          onPressPostOpts={() => onPressPostOpts(id, userId1, userId2, !isMet ? true: createdByMe,isMet)}
          onPressLike={() => {
            console.log('like');

            likePost(
              { postId: id },
              {
                onSuccess(data) {
                  setLikesCount(prev => (liked ? prev - 1 : prev + 1));
                  setLiked(prev => !prev);
                },
              }
            );
          }}
          onPressShare={() => {
            setPostId(id);
          }}
          onPressComment={() => setCommentModal(prev => !prev)}
          onPressBookmark={() =>
            bookmark(
              { postId: id },
              {
                onSuccess() {
                  setBookmarksCount(prev => (bookmarked ? prev - 1 : prev + 1));
                  setBookmarked(prev => !prev);
                },
              }
            )
          }
        />
      </View>
    </>
  );
};

export default React.memo(FeedItem);
