import { Image, View, FlatList, Dimensions, Text, AppState } from 'react-native';
import { useCallback, useEffect, useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useIsFocused } from '@react-navigation/native';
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
import { useDispatch, useSelector } from 'react-redux';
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
import VideoWithLoader from '../../../components/VideoWithLoader';
import { updateBookmarkCount } from '../../../store/uiSlice';
import CardSheet from '../../moments/components/CardSheet';
import ReachargeSheet from '../../moments/components/RechargeSheet';

const sampleImage =
  'https://static.vecteezy.com/system/resources/thumbnails/006/299/377/original/free-download-raining-stock-clip-free-video.jpg';

interface Props {
  createdByMe: boolean;
  currentIndex: number;
  data?: any;
  gotoDetailOnPress?: boolean;
  id: string;
  index: number;
  isMet: any;
  loggedInUser: any;
  media: {
    mediaId: string;
    mediaType: 'video' | 'image';
  }[];
  metCount: any;
  onPressLike: (index: number) => void;
  onPressPostOpts: (
    id: string,
    id1: any,
    id2: any,
    createdBy: boolean,
    metId?: string,
    data?: any
  ) => void;
  post: any;
  postId: string;
  quizzData: any;
  ratingData: any;
  setPostId: any;
  showOnlyPost?: boolean;
  useTabHeight?: boolean;
  usersData: any;
  username?: string | any;
  users?: any;
  isProductPost?: boolean;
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
const audioRecorderPlayer = new AudioRecorderPlayer();

const FeedItem = ({
  createdByMe,
  currentIndex,
  data,
  gotoDetailOnPress = false,
  id,
  index,
  isMet,
  loggedInUser: user,
  media,
  metCount,
  onPressPostOpts,
  post,
  postId,
  ratingData,
  setPostId,
  showOnlyPost,
  useTabHeight = true,
  usersData,
  username,
  users,
  isProductPost
}: Props) => {
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const { audio: { mediaId: audio = undefined } = {} } = post && post.audio ? post : {};
  const { text: caption = '', shareCount: shares = 0, subText = '' } = post ? post : {};
  const userId1 = usersData?.[0]?.user?._id || usersData?.user?._id;
  const userId2 = usersData?.[1]?.user?._id || '';
  const username1 = '@' + usersData?.[0]?.user?.userName;
  const username2 = usersData?.[1] ? '@' + users?.[1]?.user.userName : '';
  const userpic1 = usersData?.[0]?.user?.photo || usersData?.photo;
  const userpic2 = usersData?.[1]?.user?.photo || '';
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const sound = useRef(isAudioPlaying);
  sound.current = isAudioPlaying;
  const canGoBack = !showOnlyPost;
  const showCrossIcon = !showOnlyPost;
  const { rating } = useSelector(restaurantReviewSelector);
  const [liked, setLiked] = useState<boolean>(data?.isLiked || false);
  console.log(data?.bookmarkDetails, 'data');
  const [bookmarked, setBookmarked] = useState(data?.isBookmarked || data?.bookmarkDetails?.isBookmarked || false);
  const [bookmarkCount, setBookmarkCount] = useState(data?.bookmarkCount || data?.entityDetails?.bookmarkCount || 0);
  const [commentData, setCommentData] = useState<Comment[]>([]);
  const [commentModal, setCommentModal] = useState(false);
  const [activeIndex0, setActiveIndex0] = useState(0);
  const [likesCount, setLikesCount] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const isVideoLoadedRef = useRef(isVideoLoaded);
  isVideoLoadedRef.current = isVideoLoaded;
  const [videoPaused, setVideoPaused] = useState(false);
  const [isVisibleCardSheet, setIsVisibleCardSheet] = React.useState(false);
  const [isVisibleRechargeSheet, setIsVisibleRechargeSheet] = React.useState(false);
  const [AppleCount, setAppleCount] = useState(0);
  const videoPausedRef = useRef(videoPaused);
  videoPausedRef.current = videoPaused;
  const { mutate: bookmark } = useMutation(Api.bookMarkPost);
  const { mutate: unBookmark } = useMutation(Api.unBookmark);
  const { mutate: likePost } = useMutation(Api.likeUnlikePost);
  const { mutate: unLikePost } = useMutation(Api.UnlikePost);

  console.log(data?.bookmarkCount, 'bookmarkCount');
  console.log(data?.isBookmarked, 'isBookmarked');
  console.log(data, 'postData');
  const countAllComments = (comments: NormalizedComment[]): number => {
    return comments.reduce((total, comment) => {
      // Count this comment
      let commentCount = 1;
      
      // If nested comments are loaded, count them recursively
      if (comment.nestedComments && comment.nestedComments.length > 0) {
        commentCount += countAllComments(comment.nestedComments);
      } 
      // If nested comments aren't loaded yet, use the repliesCount property
      else if (comment.repliesCount > 0) {
        commentCount += comment.repliesCount;
      }
      
      return total + commentCount;
    }, 0);
  };

  const { data: commentsData } = useQuery(`postComments-${postId}`, () =>
    Api.getPostComments({ postId })
  );
  const indexRef = useRef(index);
  indexRef.current = index;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const isFocusedRef = useRef(isFocused);
  isFocusedRef.current = isFocused;

  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  useEffect(() => {
    if (user) {
      setLiked(data?.likeDetails?.isLiked);
      setLikesCount(data?.likeDetails?.totalLikes || 0);
    }
  }, [data?.likes, user]);

  const startPlayback = async () => {
    await audioRecorderPlayer?.startPlayer(getAudioLink(audio));
    setIsAudioPlaying(true);
  };
  const pauseAudio = async () => {
    try {
      if (!sound.current) return;
      await audioRecorderPlayer?.pausePlayer();
      setIsAudioPlaying(false);
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  };

  const stopAudio = async (removeListener = false) => {
    try {
      await audioRecorderPlayer?.stopPlayer();
      setIsAudioPlaying(false);
      if (removeListener) audioRecorderPlayer.removePlayBackListener();
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  };

  const onPlayBack = async (e: PlayBackType) => {
    if (!isFocusedRef.current || currentIndexRef.current !== indexRef.current) {
      stopAudio();
    } else if (!videoPausedRef.current && !sound.current) playAudio();

    if (e.currentPosition !== e.duration) return;

    await audioRecorderPlayer?.stopPlayer();
    await startPlayback();
  };
  const totalCommentsCount = countAllComments(commentData);
  const resumeAudio = async () => {
    if (!audio || !isFocused) return;

    try {
      await audioRecorderPlayer?.resumePlayer();
      setIsAudioPlaying(true);
    } catch (error) {
      console.error('Error resuming audio:', error);
    }
  };

  const playAudio = async () => {
    if (!audio || !isFocused) return;

    try {
      await startPlayback();
      audioRecorderPlayer?.addPlayBackListener(onPlayBack);
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  useEffect(() => {
    socketService.on(`newComment/${postId}`, data => {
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
    if (videoPausedRef.current) pauseAudio();
    else resumeAudio();
  };
  const onPress = (video: boolean) => {
    const singlePress = video ? onVideoSingleTap : onSingleTap;

    debounce(singlePress, onDoubleTap);
  };

  const onClose = () => {
    setIsVisibleCardSheet(false);
    setIsVisibleRechargeSheet(true);
  };

  const sendGiftData = async () => {
    const gift = 'strawberry';
    try {
      const response = await Api.sendGift({ postId, gift });
      console.log('🚀 ~ sendGiftData ~ reponse:', response);
      setAppleCount(prev => (AppleCount ? prev - 1 : prev + 1));
    } catch (error: any) {
      console.log('🚀 ~ sendGiftData ~ error:', error);
      const parsedError = JSON.parse(error?.message || '');
      const message = parsedError.message;
      if (message === 'Insufficient cowries') {
        setIsVisibleCardSheet(true);
      }
    }
  };
  console.log(liked, 'likedPost');
  return (
    <>
   
{isProductPost && (
  <View className="absolute bottom-16 left-4 z-10 bg-green-600 rounded-lg px-2 py-1">
    <Text className="text-white font-bold">Join2save 50% with me</Text>
  </View>
)}
      <View style={{ width: '100%', height: '100%' }}>
        {canGoBack && username !== undefined && (
          <MomentCameraHeader
            showCrossIcon={showCrossIcon}
            goBack={goBack}
            matchedUserUsername={isMet ? username : undefined}
          />
        )}
        <View className="flex-row space-x-2 self-center items-center absolute top-4 z-[99999999]">
          <FeedItemIndex indexCount={media.length} activeIndex={activeIndex0} />
        </View>
        {metCount ? (
          <View
            className="absolute z-20 flex-row self-center items-center right-8"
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
              renderItem={({ item, index }) => {
                return (
                  <Pressable
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: canGoBack ? wW - 22 : wW,
                      height: '100%',
                    }}
                    onPress={() => onPress(item.mediaType.includes('video'))}>
                    {item.mediaType.includes('video') ? (
                      <VideoWithLoader
                        isLoaded={isVideoLoaded}
                        setIsLoaded={setIsVideoLoaded}
                        mediaId={item.mediaId}
                        muted={audio ? true : false}
                        paused={
                          !isFocused ||
                          indexRef.current !== currentIndex ||
                          activeIndex0 !== index ||
                          videoPaused
                        }
                      />
                    ) : (
                      <ImageWithLoader
                        onImageLoaded={() => {}}
                        resizeMode="cover"
                        style={{
                          width: '100%',
                          height: Dimensions.get('screen').height,
                        }}
                        source={{
                          uri: item.mediaId,
                        }}
                      />
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        )}
 
        <Commentsui
          postId={postId}
          likes={likesCount}
          useTabHeight={useTabHeight}
          visible={commentModal}
          setVisible={() => setCommentModal(prev => !prev)}
          comments={commentsData?.data?.data ?? null}
          commentsCount={totalCommentsCount}
          data={commentData}
          setData={setCommentData}
        />
        <FeedItemDetailsBar
          loggedInUser={user}
          users={users}
          dispatch={dispatch}
          userId1={userId1}
          userId2={userId2}
          navigate={navigate}
          rating={ratingData?.star ? ratingData?.star : rating}
          restaurantData={ratingData?.to}
          paddingBottom={canGoBack ? 30 : 12}
          userFirst={{
            emotion: '😄',
            username: username1 || '@userFirst',
            avatar: userpic1 || null,
          }}
          userSecond={{
            emotion: '😍',
            username: users?.[1]?.user.userName ? username2 : '',
            avatar: userpic2 || null,
          }}
          subText={subText}
          caption={caption}
          isOtherUserFollowed={data?.isFollowed}
        />
        <FeedItemActionBar
          liked={liked}
          bookmarked={bookmarked}
          bookmarks={bookmarkCount}
          Apples={AppleCount}
          shares={shares ? shares : data?.shareCount}
          likes={likesCount}
          rating={ratingData?.star ? ratingData?.star : rating}
          isVisibleCardSheet={isVisibleCardSheet}
          setIsVisibleCardSheet={setIsVisibleCardSheet}
          comments={totalCommentsCount}
          onPressPostOpts={() => {
            console.log(data, 'date12');
            onPressPostOpts(id, userId1, userId2, !isMet ? true : createdByMe, isMet, {
              data: data,
              index: activeIndex0,
            });
          }}
          onPressLike={() => {
           
           !liked ? likePost(
              { entity: id, entityType: 'post' },
              {
                onSuccess() {
                  console.log('Success');
                  setLikesCount(prev => prev + 1);
                  setLiked(true);
                },
              }
            ) : unLikePost(
              { entity: id, entityType: 'post' },
              {
                onSuccess(data) {
                  setLikesCount(prev => prev - 1);
                  setLiked(false);
                  console.log('unlikedata', data);
                },
              }
            );
          }}
          onPressShare={() => {
            setPostId(id);
          }}
          onPressComment={() => setCommentModal(prev => !prev)}
          onPressBookmark={() =>
          !bookmarked ?  bookmark(
              { entity: id, entityType: 'post' },
              {
                onSuccess: (data) => {
                  console.log(data, 'bookmarked');
                  dispatch(updateBookmarkCount(id));
                  setBookmarkCount(prev => (prev + 1));
                  setBookmarked(prev => !prev);
                },
                onError: error => {
                  console.error('Bookmark error:', error);
                },
              }
            ) : unBookmark(
              { entity: id, entityType: 'post' },
              {
              onSuccess: (data) => {
                console.log(data, 'unbookmarked');
                dispatch(updateBookmarkCount(id));
                setBookmarkCount(prev => ( prev - 1 ));
                setBookmarked(prev => !prev);
              },
              onError: error => {
                console.error('Bookmark error:', error);
              },
            }  
              )
          }
          onPressApple={sendGiftData}
        />
      </View>
      {isVisibleCardSheet && (
        <CardSheet
          isVisibleCardSheet={isVisibleCardSheet}
          setIsVisibleCardSheet={setIsVisibleCardSheet}
          onClose={onClose}
        />
      )}
      {isVisibleRechargeSheet && (
        <ReachargeSheet
          isVisibleRechargeSheet={isVisibleRechargeSheet}
          setIsVisibleRechargeSheet={setIsVisibleRechargeSheet}
        />
      )}
    </>
  );
};

export default React.memo(FeedItem);
