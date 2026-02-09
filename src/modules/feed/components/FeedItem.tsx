import { FlatList, Image, Pressable, Text, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { NavigationProp, useIsFocused } from '@react-navigation/native';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { units, wW } from '../../../utils/helpers';
// @ts-ignore
import BorderedText from '../components/BorderedText';
import FeedItemIndex from '../components/FeedItemIndex';

import FeedItemActionBar from './FeedItemActionBar';
import FeedItemDetailsBar from './FeedItemDetailsBar';
import Commentsui from './CommentsUi';
import { getAudioLink } from '../../../modules/moments/helpers/imageHelpers';
import MomentCameraHeader from '../../../modules/moments/components/MomentCameraHeader';
import { useDispatch, useSelector } from 'react-redux';
import socketService from '../../../services/client/Socket';
import { Comment } from '../types/feedTypes';
import { restaurantReviewSelector } from '../../../store/restaurant/restaurantSlice';
import Sound from 'react-native-sound';
import ImageWithLoader from '../../../components/Image';
import VideoWithLoader from '../../../components/VideoWithLoader';
import CardSheet from '../../moments/components/CardSheet';
import ReachargeSheet from '../../moments/components/RechargeSheet';
import {
  useFeedBookmarkMutation,
  useFeedUnbookmarkMutation,
  useLikeUnlikePostMutation,
  useSendGiftMutation,
} from '../../../services/feed/feed.mutation';
import { usePostCommentsQuery } from '../../../services/feed/feed.query';
import { useFeedActions } from '../context/FeedActionsContext';
import type { FeedItemVM } from '../adapters/feedItemAdapter';
import { userSelector } from '../../../store/auth/userSelectors';
import { socketEvent } from '../../../services/socket/events';

const sampleImage =
  'https://static.vecteezy.com/system/resources/thumbnails/006/299/377/original/free-download-raining-stock-clip-free-video.jpg';

type FeedItemProps = {
  vm: FeedItemVM;
  index: number;
  currentIndex: number;
  showOnlyPost?: boolean;
  useTabHeight?: boolean;
  username?: string;
};

type FeedItemViewProps = {
  isProductPost: boolean;
  canGoBack: boolean;
  showCrossIcon: boolean;
  goBack: () => void;
  username?: string;
  isMet: boolean;
  metCount?: number;
  media: { mediaId: string; mediaType: string }[];
  activeIndex0: number;
  onActiveIndexChange: (nextIndex: number) => void;
  onPressMedia: (isVideo: boolean) => void;
  isVideoLoaded: boolean;
  setIsVideoLoaded: (next: boolean) => void;
  audio?: string;
  isFocused: boolean;
  currentIndex: number;
  index: number;
  videoPaused: boolean;
  postId: string;
  likesCount: number;
  useTabHeight: boolean;
  commentModal: boolean;
  toggleCommentModal: () => void;
  comments: any;
  totalCommentsCount: number;
  commentData: Comment[];
  setCommentData: React.Dispatch<React.SetStateAction<Comment[]>>;
  user: any;
  users: any;
  dispatch: any;
  navigate: any;
  userId1: string;
  userId2: string;
  rating: number | null;
  ratingData: any;
  restaurantData: any;
  caption: string;
  subText: string;
  userFirst: { emotion?: string; username: string; avatar: any };
  userSecond: { emotion?: string; username: string; avatar: any };
  isOtherUserFollowed: boolean;
  liked: boolean;
  bookmarked: boolean;
  bookmarkCount: number;
  appleCount: number;
  shares: number;
  onPressPostOpts: () => void;
  onPressLike: () => void;
  onPressShare: () => void;
  onPressBookmark: () => void;
  onPressApple: () => void;
  isVisibleCardSheet: boolean;
  setIsVisibleCardSheet: React.Dispatch<React.SetStateAction<boolean>>;
  isVisibleRechargeSheet: boolean;
  setIsVisibleRechargeSheet: React.Dispatch<React.SetStateAction<boolean>>;
  onCloseRechargeSheet: () => void;
};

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

Sound.setCategory('Playback');

const FeedItem = ({
  vm,
  index,
  currentIndex,
  showOnlyPost,
  useTabHeight = true,
  username,
}: FeedItemProps) => {
  const { user } = useSelector(userSelector);
  const dispatch = useDispatch();
  const isFocused = useIsFocused();

  const { openPostOptions, openShare } = useFeedActions();
  const sendGiftMutation = useSendGiftMutation();

  const {
    id,
    postId,
    post,
    data,
    users,
    media,
    metId,
    createdByMe,
    metCount,
    gotoDetailOnPress,
    ratingData,
    isProductPost,
  } = vm;
  const isMet = Boolean(metId);
  const dataAny = data as any;

  const { audio: { mediaId: audio = undefined } = {} } = post && post.audio ? post : {};
  const { text: caption = '', shareCount: shares = 0, subText = '' } = post ? post : {};
  const userId1 = users?.[0]?.user?._id || '';
  const userId2 = users?.[1]?.user?._id || '';
  const username1 = '@' + (users?.[0]?.user?.userName ?? '');
  const username2 = users?.[1]?.user?.userName ? '@' + users?.[1]?.user?.userName : '';
  const userpic1 = users?.[0]?.user?.photo || null;
  const userpic2 = users?.[1]?.user?.photo || null;
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const sound = useRef(isAudioPlaying);
  sound.current = isAudioPlaying;
  const canGoBack = !showOnlyPost;
  const showCrossIcon = !showOnlyPost;
  const { rating } = useSelector(restaurantReviewSelector);
  const [liked, setLiked] = useState<boolean>(dataAny?.isLiked || false);
  const [bookmarked, setBookmarked] = useState(
    dataAny?.isBookmarked || dataAny?.bookmarkDetails?.isBookmarked || false
  );
  const [bookmarkCount, setBookmarkCount] = useState(
    dataAny?.bookmarkCount || dataAny?.entityDetails?.bookmarkCount || 0
  );
  const [commentData, setCommentData] = useState<Comment[]>([]);
  const [commentModal, setCommentModal] = useState(false);
  const [activeIndex0, setActiveIndex0] = useState(0);
  const [likesCount, setLikesCount] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const soundRef = useRef<Sound | null>(null);
  const isVideoLoadedRef = useRef(isVideoLoaded);
  isVideoLoadedRef.current = isVideoLoaded;
  const [videoPaused, setVideoPaused] = useState(false);
  const [isVisibleCardSheet, setIsVisibleCardSheet] = React.useState(false);
  const [isVisibleRechargeSheet, setIsVisibleRechargeSheet] = React.useState(false);
  const [AppleCount, setAppleCount] = useState(0);
  const videoPausedRef = useRef(videoPaused);
  videoPausedRef.current = videoPaused;
  const videoTapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bookmarkMutation = useFeedBookmarkMutation();
  const unbookmarkMutation = useFeedUnbookmarkMutation();
  const { mutate: likePost } = useLikeUnlikePostMutation();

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

  const { data: commentsData } = usePostCommentsQuery(postId);
  const indexRef = useRef(index);
  indexRef.current = index;

  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  const isFocusedRef = useRef(isFocused);
  isFocusedRef.current = isFocused;

  const { navigate, goBack } = useAppNavigation<NavigationProp<any>>();
  useEffect(() => {
    if (user) {
      setLiked(dataAny?.likeDetails?.isLiked);
      setLikesCount(dataAny?.likeDetails?.totalLikes || 0);
    }
  }, [dataAny?.likes, user]);

  const startPlayback = async () => {
    if (!audio) return;
    const audioUrl = getAudioLink(audio);
    soundRef.current = new Sound(audioUrl, '', error => {
      if (error) {
        console.error('Failed to load audio', error);
        return;
      }
      soundRef.current?.play(success => {
        if (success) {
          setIsAudioPlaying(false);
          if (isFocusedRef.current && currentIndexRef.current === indexRef.current) {
            startPlayback(); // Loop
          }
        }
      });
      setIsAudioPlaying(true);
    });
  };

  const pauseAudio = async () => {
    try {
      if (!sound.current || !soundRef.current) return;
      soundRef.current.pause();
      setIsAudioPlaying(false);
    } catch (error) {
      console.error('Error pausing audio:', error);
    }
  };

  const totalCommentsCount = countAllComments(commentData);
  const handleSocketComment = React.useCallback((data: any) => {
    setCommentData(data?.commentsData?.result?.reverse());
  }, []);

  const resumeAudio = async () => {
    if (!audio || !isFocused) return;

    try {
      if (soundRef.current) {
        soundRef.current.play();
        setIsAudioPlaying(true);
      }
    } catch (error) {
      console.error('Error resuming audio:', error);
    }
  };

  useEffect(() => {
    return socketService.on(socketEvent.newCommentForPost(postId), handleSocketComment);
  }, [handleSocketComment, postId]);

  const onSingleTap = () => (!gotoDetailOnPress ? null : navigate('FeedDetailView', { postId }));

  const onDoubleTap = () =>
    likePost(
      { entity: id, entityType: 'post' },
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

  const onVideoTap = () => {
    if (videoTapTimeoutRef.current) {
      clearTimeout(videoTapTimeoutRef.current);
      videoTapTimeoutRef.current = null;
      onDoubleTap();
      return;
    }

    onVideoSingleTap();
    videoTapTimeoutRef.current = setTimeout(() => {
      videoTapTimeoutRef.current = null;
    }, TIMEOUT);
  };

  const onPress = (video: boolean) => {
    if (video) {
      onVideoTap();
      return;
    }
    debounce(onSingleTap, onDoubleTap);
  };

  useEffect(() => {
    return () => {
      if (videoTapTimeoutRef.current) {
        clearTimeout(videoTapTimeoutRef.current);
        videoTapTimeoutRef.current = null;
      }
    };
  }, []);

  const onClose = () => {
    setIsVisibleCardSheet(false);
    setIsVisibleRechargeSheet(true);
  };

  const sendGiftData = async () => {
    const gift = 'strawberry';
    try {
      await sendGiftMutation.mutateAsync({ postId, gift });
      setAppleCount(prev => (AppleCount ? prev - 1 : prev + 1));
    } catch (error: any) {
      const parsedError = JSON.parse(error?.message || '');
      const message = parsedError.message;
      if (message === 'Insufficient cowries') {
        setIsVisibleCardSheet(true);
      }
    }
  };

  const toggleCommentModal = () => setCommentModal(prev => !prev);

  const onPressPostOpts = () => {
    openPostOptions({
      postId: id,
      userId1,
      userId2,
      createdBy: !isMet ? true : createdByMe,
      metId,
      data: dataAny,
      activeMediaIndex: activeIndex0,
    });
  };

  const onPressLike = () => {
    setLikesCount(prev => (liked ? prev - 1 : prev + 1));
    setLiked(prev => !prev);
    likePost({ entity: id, entityType: 'post' });
  };

  const onPressShare = () => openShare(id);

  const onPressBookmark = () => {
    if (!bookmarked) {
      bookmarkMutation.mutate(id, {
        onSuccess: () => {
          setBookmarkCount(prev => prev + 1);
          setBookmarked(prev => !prev);
        },
        onError: error => {
          console.error('Bookmark error:', error);
        },
      });
      return;
    }

    unbookmarkMutation.mutate(id, {
      onSuccess: () => {
        setBookmarkCount(prev => prev - 1);
        setBookmarked(prev => !prev);
      },
      onError: error => {
        console.error('Bookmark error:', error);
      },
    });
  };

  return (
    <FeedItemView
      isProductPost={isProductPost ?? false}
      canGoBack={canGoBack}
      showCrossIcon={showCrossIcon}
      goBack={goBack}
      username={username}
      isMet={isMet}
      metCount={metCount}
      media={media as any}
      activeIndex0={activeIndex0}
      onActiveIndexChange={setActiveIndex0}
      onPressMedia={onPress}
      isVideoLoaded={isVideoLoaded}
      setIsVideoLoaded={setIsVideoLoaded}
      audio={audio}
      isFocused={isFocused}
      currentIndex={currentIndex}
      index={index}
      videoPaused={videoPaused}
      postId={postId}
      likesCount={likesCount}
      useTabHeight={useTabHeight}
      commentModal={commentModal}
      toggleCommentModal={toggleCommentModal}
      comments={commentsData?.data?.data ?? null}
      totalCommentsCount={totalCommentsCount}
      commentData={commentData}
      setCommentData={setCommentData}
      user={user}
      users={users}
      dispatch={dispatch}
      navigate={navigate}
      userId1={userId1}
      userId2={userId2}
      rating={rating}
      ratingData={ratingData}
      restaurantData={ratingData?.to}
      caption={caption}
      subText={subText}
      userFirst={{
        emotion: '😄',
        username: username1 || '@userFirst',
        avatar: userpic1 || null,
      }}
      userSecond={{
        emotion: '😍',
        username: users?.[1]?.user?.userName ? username2 : '',
        avatar: userpic2 || null,
      }}
      isOtherUserFollowed={dataAny?.isFollowed}
      liked={liked}
      bookmarked={bookmarked}
      bookmarkCount={bookmarkCount}
      appleCount={AppleCount}
      shares={shares ? shares : dataAny?.shareCount}
      onPressPostOpts={onPressPostOpts}
      onPressLike={onPressLike}
      onPressShare={onPressShare}
      onPressBookmark={onPressBookmark}
      onPressApple={sendGiftData}
      isVisibleCardSheet={isVisibleCardSheet}
      setIsVisibleCardSheet={setIsVisibleCardSheet}
      isVisibleRechargeSheet={isVisibleRechargeSheet}
      setIsVisibleRechargeSheet={setIsVisibleRechargeSheet}
      onCloseRechargeSheet={onClose}
    />
  );
};

const FeedItemView = ({
  isProductPost,
  canGoBack,
  showCrossIcon,
  goBack,
  username,
  isMet,
  metCount,
  media,
  activeIndex0,
  onActiveIndexChange,
  onPressMedia,
  isVideoLoaded,
  setIsVideoLoaded,
  audio,
  isFocused,
  currentIndex,
  index,
  videoPaused,
  postId,
  likesCount,
  useTabHeight,
  commentModal,
  toggleCommentModal,
  comments,
  totalCommentsCount,
  commentData,
  setCommentData,
  user,
  users,
  dispatch,
  navigate,
  userId1,
  userId2,
  rating,
  ratingData,
  restaurantData,
  caption,
  subText,
  userFirst,
  userSecond,
  isOtherUserFollowed,
  liked,
  bookmarked,
  bookmarkCount,
  appleCount,
  shares,
  onPressPostOpts,
  onPressLike,
  onPressShare,
  onPressBookmark,
  onPressApple,
  isVisibleCardSheet,
  setIsVisibleCardSheet,
  isVisibleRechargeSheet,
  setIsVisibleRechargeSheet,
  onCloseRechargeSheet,
}: FeedItemViewProps) => {
  const isCurrentInList = isFocused && currentIndex === index;
  const actionBarBottomOffset = canGoBack ? 34 : 24;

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
            style={{ top: units.vh * 20 }}
          >
            <BorderedText size={50}>{metCount}</BorderedText>
          </View>
        ) : null}

        {media.length === 0 ? (
          <Image resizeMode="cover" className="w-full h-full" source={{ uri: sampleImage }} />
        ) : (
          <View className="h-full ">
            <FlatList
              data={media}
              keyExtractor={(_, i) => i.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={ev => {
                const pageWidth = canGoBack ? wW - 22 : wW;
                onActiveIndexChange(Math.round(ev.nativeEvent.contentOffset.x / pageWidth));
              }}
              renderItem={({ item, index: mediaIndex }) => {
                return (
                  <Pressable
                    style={{
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: canGoBack ? wW - 22 : wW,
                      height: '100%',
                    }}
                    onPress={() => onPressMedia(item.mediaType.includes('video'))}
                  >
                    {item.mediaType.includes('video') ? (
                      <VideoWithLoader
                        isLoaded={isVideoLoaded}
                        setIsLoaded={setIsVideoLoaded}
                        mediaId={item.mediaId}
                        muted={Boolean(audio)}
                        paused={!isCurrentInList || activeIndex0 !== mediaIndex || videoPaused}
                      />
                    ) : (
                      <ImageWithLoader
                        onImageLoaded={() => {}}
                        resizeMode="cover"
                        style={{
                          width: '100%',
                          height: '100%',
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
          setVisible={toggleCommentModal}
          comments={comments}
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
          restaurantData={restaurantData}
          paddingBottom={canGoBack ? 30 : 12}
          userFirst={userFirst}
          userSecond={userSecond}
          subText={subText}
          caption={caption}
          isOtherUserFollowed={isOtherUserFollowed}
        />
        <FeedItemActionBar
          liked={liked}
          bookmarked={bookmarked}
          bookmarks={bookmarkCount}
          Apples={appleCount}
          shares={shares}
          likes={likesCount}
          rating={ratingData?.star ? ratingData?.star : rating}
          isVisibleCardSheet={isVisibleCardSheet}
          setIsVisibleCardSheet={setIsVisibleCardSheet}
          comments={totalCommentsCount}
          onPressPostOpts={onPressPostOpts}
          onPressLike={onPressLike}
          onPressShare={onPressShare}
          onPressComment={toggleCommentModal}
          onPressBookmark={onPressBookmark}
          onPressApple={onPressApple}
          bottomOffset={actionBarBottomOffset}
        />
      </View>
      {isVisibleCardSheet && (
        <CardSheet
          isVisibleCardSheet={isVisibleCardSheet}
          setIsVisibleCardSheet={setIsVisibleCardSheet}
          onClose={onCloseRechargeSheet}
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
