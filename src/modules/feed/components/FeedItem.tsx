import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import { NavigationProp, useIsFocused } from '@react-navigation/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { units } from '../../../utils/helpers';
// @ts-ignore
import BorderedText from '../components/BorderedText';
import FeedItemIndex from '../components/FeedItemIndex';

import FeedItemActionBar from './FeedItemActionBar';
import FeedItemDetailsBar from './FeedItemDetailsBar';
import Commentsui, { normalizeComment } from './CommentsUi';
import { getAudioLink } from '../../../modules/moments/helpers/imageHelpers';
import MomentCameraHeader from '../../../modules/moments/components/MomentCameraHeader';
import { useDispatch, useSelector } from 'react-redux';
import socketService from '../../../services/client/Socket';
import { Comment } from '../types/feedTypes';
import { restaurantReviewSelector } from '../../../store/restaurant/restaurantSlice';
import Sound from 'react-native-sound';
import ImageWithLoader from '../../../components/Image';
import VideoWithLoader from '../../../components/VideoWithLoader';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import CardSheet from '../../moments/components/CardSheet';
import ReachargeSheet from '../../moments/components/RechargeSheet';
import {
  useFeedToggleBookmarkMutation,
  useLikeUnlikePostMutation,
  useSendGiftMutation,
} from '../../../services/feed/feed.mutation';
import { usePostCommentsQuery } from '../../../services/feed/feed.query';
import { useFeedActions } from '../context/FeedActionsContext';
import { useBookmarkState } from '../context/BookmarkStateContext';
import type { FeedItemVM } from '../adapters/feedItemAdapter';
import type { CommentResponse } from '../../../types/CommentTypes';
import { userSelector } from '../../../store/auth/userSelectors';
import { socketEvent } from '../../../services/socket/events';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import {
  setChannelName,
  setStreamRole,
  setStreamToken,
  setStreamType,
} from '../../../store/golive';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { toast } from 'sonner-native';
import PauseVideoIcon from '../../../../assets/svg/PauseVideoIcon.svg';
import LottieView from 'lottie-react-native';

const sampleImage =
  'https://static.vecteezy.com/system/resources/thumbnails/006/299/377/original/free-download-raining-stock-clip-free-video.jpg';

type FeedItemProps = {
  vm: FeedItemVM;
  index: number;
  currentIndex: number;
  showOnlyPost?: boolean;
  useTabHeight?: boolean;
  username?: string;
  openMomentDetailOnVideoTap?: boolean;
};

type FeedItemViewProps = {
  isProductPost: boolean;
  canGoBack: boolean;
  showCrossIcon: boolean;
  product?: any;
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
  isLiveStreamPost: boolean;
  liveStreamCover: string;
  liveStreamUsername: string;
  liveStreamAvatar?: string | null;
  onPressLiveStream: () => void;
  isJoiningLive: boolean;
  onSwipeToCreatorProfile: () => void;
  showLikeAnimation: boolean;
  likeAnimationKey: number;
};

const TIMEOUT = 250;
const SWIPE_TO_PROFILE_THRESHOLD = 28;

const resolveUserId = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && '_id' in (value as any)) {
    const id = (value as any)._id;
    return typeof id === 'string' ? id : '';
  }
  return '';
};

Sound.setCategory('Playback');

const FeedItem = ({
  vm,
  index,
  currentIndex,
  showOnlyPost,
  useTabHeight = true,
  username,
  openMomentDetailOnVideoTap = false,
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
  const creatorUserId = resolveUserId(
    dataAny?.met?.createdBy ??
      dataAny?.createdBy ??
      dataAny?.post?.createdBy ??
      dataAny?.user?._id ??
      dataAny?.post?.user?._id ??
      userId1
  );
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const sound = useRef(isAudioPlaying);
  sound.current = isAudioPlaying;
  const canGoBack = !showOnlyPost;
  const showCrossIcon = !showOnlyPost;
  const { rating } = useSelector(restaurantReviewSelector);
  const [liked, setLiked] = useState<boolean>(dataAny?.isLiked || false);

  // Use global bookmark state
  const { bookmarkState, setBookmarkState } = useBookmarkState(id);

  // Initialize bookmark state from data on mount and when data changes
  useEffect(() => {
    const isBookmarkedFromData =
      dataAny?.isBookmarked || dataAny?.bookmarkDetails?.isBookmarked || false;
    const bookmarkCountFromData =
      dataAny?.bookmarkCount || dataAny?.entityDetails?.bookmarkCount || 0;

    // Only set if we don't have state yet or if data changed
    if (
      !bookmarkState ||
      bookmarkState.isBookmarked !== isBookmarkedFromData ||
      bookmarkState.bookmarkCount !== bookmarkCountFromData
    ) {
      setBookmarkState(isBookmarkedFromData, bookmarkCountFromData);
    }
  }, [
    dataAny?.isBookmarked,
    dataAny?.bookmarkDetails?.isBookmarked,
    dataAny?.bookmarkCount,
    dataAny?.entityDetails?.bookmarkCount,
    bookmarkState,
    setBookmarkState,
  ]);

  // Get current bookmark values from global state
  const bookmarked = bookmarkState?.isBookmarked ?? false;
  const bookmarkCount = bookmarkState?.bookmarkCount ?? 0;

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
  const mediaTapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const likeAnimationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toggleBookmarkMutation = useFeedToggleBookmarkMutation();
  const { mutate: likePost } = useLikeUnlikePostMutation();
  const agoraTokenMutation = useAgoraTokenMutation();
  const [isJoiningLive, setIsJoiningLive] = useState(false);
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const [likeAnimationKey, setLikeAnimationKey] = useState(0);

  const countAllComments = (comments: any): number => {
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
    const raw = data?.commentsData?.result;
    if (!Array.isArray(raw)) return;
    setCommentData(
      raw.map((c: CommentResponse) => normalizeComment(c)).reverse()
    );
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

  const onSingleTap = () =>
    !gotoDetailOnPress ? null : navigate(isMet ? 'MomentDetailView' : 'FeedDetailView', { postId });

  const shouldOpenDetailOnVideoTap = isMet && gotoDetailOnPress && openMomentDetailOnVideoTap;

  const toggleLikeState = React.useCallback(() => {
    setLiked(prevLiked => {
      const nextLiked = !prevLiked;
      setLikesCount(prevCount => Math.max(0, prevCount + (nextLiked ? 1 : -1)));
      return nextLiked;
    });
  }, []);

  const sendLikeToggle = React.useCallback(() => {
    toggleLikeState();
    likePost(
      { entity: id, entityType: 'post' },
      {
        onError() {
          toggleLikeState();
        },
      }
    );
  }, [id, likePost, toggleLikeState]);

  const onDoubleTap = () => sendLikeToggle();
  const playLikeAnimation = () => {
    setLikeAnimationKey(prev => prev + 1);
    setShowLikeAnimation(true);
    if (likeAnimationTimeoutRef.current) {
      clearTimeout(likeAnimationTimeoutRef.current);
    }
    likeAnimationTimeoutRef.current = setTimeout(() => {
      setShowLikeAnimation(false);
    }, 1400);
  };

  const onVideoSingleTap = () => {
    setVideoPaused(prevPaused => {
      const nextPaused = !prevPaused;
      if (nextPaused) {
        pauseAudio();
      } else {
        resumeAudio();
      }
      return nextPaused;
    });
  };

  const onPress = (video: boolean) => {
    if (mediaTapTimeoutRef.current) {
      clearTimeout(mediaTapTimeoutRef.current);
      mediaTapTimeoutRef.current = null;
      onDoubleTap();
      playLikeAnimation();
      return;
    }

    mediaTapTimeoutRef.current = setTimeout(() => {
      mediaTapTimeoutRef.current = null;
      if (video && !shouldOpenDetailOnVideoTap) {
        onVideoSingleTap();
        return;
      }
      onSingleTap();
    }, TIMEOUT);
  };

  useEffect(() => {
    return () => {
      if (mediaTapTimeoutRef.current) {
        clearTimeout(mediaTapTimeoutRef.current);
        mediaTapTimeoutRef.current = null;
      }
      if (likeAnimationTimeoutRef.current) {
        clearTimeout(likeAnimationTimeoutRef.current);
        likeAnimationTimeoutRef.current = null;
      }
    };
  }, [shouldOpenDetailOnVideoTap]);

  const onClose = () => {
    setIsVisibleCardSheet(false);
    setIsVisibleRechargeSheet(true);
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
    sendLikeToggle();
  };

  const onPressShare = () => openShare(id);

  const onSwipeToCreatorProfile = React.useCallback(() => {
    if (!creatorUserId) return;

    const isCurrentUser = creatorUserId === user?._id;
    if (!isCurrentUser) {
      dispatch(setOtherUserProfileId(creatorUserId));
    }
    navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
  }, [creatorUserId, dispatch, navigate, user?._id]);

  const onPressBookmark = () => {
    if (!bookmarked) {
      // Optimistically update global state
      setBookmarkState(true, bookmarkCount + 1);

      toggleBookmarkMutation.mutate(id, {
        onSuccess: () => {
          // State already updated optimistically
        },
        onError: error => {
          console.error('Bookmark error:', error);
          // Revert on error
          setBookmarkState(false, bookmarkCount);
        },
      });
      return;
    }

    // Optimistically update global state
    setBookmarkState(false, Math.max(0, bookmarkCount - 1));

    toggleBookmarkMutation.mutate(id, {
      onSuccess: () => {
        // State already updated optimistically
      },
      onError: error => {
        console.error('Unbookmark error:', error);
        // Revert on error
        setBookmarkState(true, bookmarkCount);
      },
    });
  };

  const streamMeta = dataAny?.liveStreamData;
  const liveChannelName = post?.channelName ?? dataAny?.channelName ?? streamMeta?.channelName;
  const liveStreamType = String(
    post?.streamType ?? dataAny?.streamType ?? streamMeta?.streamType ?? 'casual'
  ).toLowerCase();
  const liveStreamToken = streamMeta?.streamToken;
  const isLiveStreamPost = Boolean(
    (post?.liveStream ?? dataAny?.liveStream) && liveChannelName && streamMeta?.isEnded !== true
  );
  const liveUser = post?.user ?? dataAny?.user ?? users?.[0]?.user;
  const liveStreamUsername =
    [liveUser?.userName, `${liveUser?.firstName ?? ''} ${liveUser?.lastName ?? ''}`.trim()].find(
      value => Boolean(value && String(value).trim())
    ) ?? 'username';
  const liveStreamAvatar = liveUser?.photo ?? null;
  const liveStreamCover =
    media?.[0]?.mediaId ?? post?.thumbnail?.mediaId ?? dataAny?.thumbnail?.mediaId ?? sampleImage;

  const onPressLiveStream = async () => {
    if (!liveChannelName || isJoiningLive) {
      if (!liveChannelName) {
        toast.error('Error', { description: 'Invalid channel information' });
      }
      return;
    }

    setIsJoiningLive(true);
    try {
      if (liveStreamToken) {
        dispatch(setStreamToken(liveStreamToken));
      }
      dispatch(setChannelName(liveChannelName));
      dispatch(setStreamRole('subscriber'));
      dispatch(setStreamType(liveStreamType));

      const response: any = await agoraTokenMutation.mutateAsync({
        channelName: liveChannelName,
        role: 'subscriber',
        userId: user?._id,
      });

      const token = response?.data?.token;
      if (!token) {
        toast.error('Error', { description: 'Unable to join livestream' });
        return;
      }

      dispatch(setStreamToken(token));
      navigate('UnifiedLiveScreen', {
        mode: liveStreamType === 'sell' ? 'sell' : 'casual',
        isViewer: true,
        tokenOfAgora: token,
        source: 'feed',
      });
    } catch (error) {
      toast.error('Error', { description: 'Unable to join livestream' });
    } finally {
      setIsJoiningLive(false);
    }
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
      product={data?.product}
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
      shares={shares ? shares : dataAny?.shareCount}
      onPressPostOpts={onPressPostOpts}
      onPressLike={onPressLike}
      onPressShare={onPressShare}
      onPressBookmark={onPressBookmark}
      isVisibleCardSheet={isVisibleCardSheet}
      setIsVisibleCardSheet={setIsVisibleCardSheet}
      isVisibleRechargeSheet={isVisibleRechargeSheet}
      setIsVisibleRechargeSheet={setIsVisibleRechargeSheet}
      onCloseRechargeSheet={onClose}
      isLiveStreamPost={isLiveStreamPost}
      liveStreamCover={liveStreamCover}
      liveStreamUsername={liveStreamUsername}
      liveStreamAvatar={liveStreamAvatar}
      onPressLiveStream={onPressLiveStream}
      isJoiningLive={isJoiningLive}
      onSwipeToCreatorProfile={onSwipeToCreatorProfile}
      showLikeAnimation={showLikeAnimation}
      likeAnimationKey={likeAnimationKey}
    />
  );
};

const FeedItemView = ({
  isProductPost,
  canGoBack,
  showCrossIcon,
  goBack,
  product,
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
  liked,
  bookmarked,
  bookmarkCount,
  shares,
  onPressPostOpts,
  onPressLike,
  onPressShare,
  onPressBookmark,
  isVisibleCardSheet,
  setIsVisibleCardSheet,
  isVisibleRechargeSheet,
  setIsVisibleRechargeSheet,
  onCloseRechargeSheet,
  isLiveStreamPost,
  liveStreamCover,
  liveStreamUsername,
  liveStreamAvatar,
  onPressLiveStream,
  isJoiningLive,
  onSwipeToCreatorProfile,
  showLikeAnimation,
  likeAnimationKey,
}: FeedItemViewProps) => {
  const isCurrentInList = isFocused && currentIndex === index;
  const actionBarBottomOffset = canGoBack ? 34 : 24;
  const { width: windowWidth } = useWindowDimensions();
  const [mediaPageWidth, setMediaPageWidth] = useState(windowWidth);
  const resolvedPageWidth = mediaPageWidth > 0 ? mediaPageWidth : Math.max(windowWidth, 1);

  useEffect(() => {
    if (windowWidth > 0) {
      setMediaPageWidth(prev => (prev === windowWidth ? prev : windowWidth));
    }
  }, [windowWidth]);

  const swipeToCreatorGesture = Gesture.Pan()
    .enabled(media.length <= 1)
    .activeOffsetX([-10, 10])
    .failOffsetY([-16, 16])
    .onEnd(event => {
      if (Math.abs(event.translationY) > 48) return;
      if (event.translationX < -SWIPE_TO_PROFILE_THRESHOLD) {
        runOnJS(onSwipeToCreatorProfile)();
      }
    });

  return (
    <>
      <GestureDetector gesture={swipeToCreatorGesture}>
        <View style={{ width: '100%', height: '100%' }}>
          {canGoBack && username !== undefined && (
            <MomentCameraHeader
              showCrossIcon={showCrossIcon}
              goBack={goBack}
              matchedUserUsername={isMet ? username : undefined}
            />
          )}
          {!isLiveStreamPost && (
            <View className="flex-row space-x-2 self-center items-center absolute top-4 z-[99999999]">
              <FeedItemIndex indexCount={media.length} activeIndex={activeIndex0} />
            </View>
          )}
          {!isLiveStreamPost && metCount ? (
            <View
              className="absolute z-20 flex-row self-center items-center right-8"
              style={{ top: units.vh * 20 }}
            >
              <BorderedText size={50}>{metCount}</BorderedText>
            </View>
          ) : null}

          {isLiveStreamPost ? (
            <Pressable className="w-full h-full" onPress={onPressLiveStream}>
              <Image
                resizeMode="cover"
                className="w-full h-full"
                source={{ uri: liveStreamCover }}
              />
              <View
                className="absolute inset-0"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
                pointerEvents="none"
              />
              <View className="absolute self-center bottom-36">
                <Text
                  className="text-white text-[20px]"
                  style={{ textShadowColor: 'rgba(0,0,0,0.55)', textShadowRadius: 8 }}
                >
                  Tap to enter live stream
                </Text>
              </View>
              <View className="absolute left-4 bottom-4 items-start">
                <View className="h-[52px] w-[52px] rounded-full border-2 border-white overflow-hidden bg-[#222]">
                  <CustomProfileAvatar
                    photo={liveStreamAvatar}
                    userName={liveStreamUsername}
                    size={52}
                    redirectToProfile={false}
                    useInitialsFallback
                  />
                </View>
                <Text className="text-white text-[16px] mt-2" numberOfLines={1}>
                  {liveStreamUsername}
                </Text>
              </View>
              <View className="absolute self-center bottom-12 bg-white rounded-full px-6 flex-row items-center">
                <Text className="text-[#E10914] text-[20px] font-semibold leading-[38px]">
                  Live
                </Text>
                <View className="h-[10px] w-[10px] rounded-full bg-[#E10914] ml-2 mt-1" />
              </View>
              {isJoiningLive && (
                <View className="absolute inset-0 items-center justify-center">
                  <ActivityIndicator size="large" color="#ffffff" />
                </View>
              )}
            </Pressable>
          ) : media.length === 0 ? (
            <Image resizeMode="cover" className="w-full h-full" source={{ uri: sampleImage }} />
          ) : (
            <View
              className="h-full "
              onLayout={event => {
                const nextWidth = Math.round(event.nativeEvent.layout.width);
                if (nextWidth > 0) {
                  setMediaPageWidth(prev => (prev === nextWidth ? prev : nextWidth));
                }
              }}
            >
              <FlatList
                data={media}
                keyExtractor={(item, i) => `${item.mediaId}-${i}`}
                horizontal
                pagingEnabled
                bounces={false}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={ev => {
                  const pageWidth = resolvedPageWidth;
                  onActiveIndexChange(Math.round(ev.nativeEvent.contentOffset.x / pageWidth));
                }}
                renderItem={({ item, index: mediaIndex }) => {
                  return (
                    <Pressable
                      style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        width: resolvedPageWidth,
                        height: '100%',
                      }}
                      onPress={() => onPressMedia(item.mediaType.includes('video'))}
                    >
                      {item?.mediaType?.includes('video') ? (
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
                      {item?.mediaType?.includes('video') &&
                        isCurrentInList &&
                        activeIndex0 === mediaIndex &&
                        videoPaused && (
                          <View
                            className="absolute inset-0 items-center justify-center"
                            pointerEvents="none"
                          >
                            <PauseVideoIcon width={90} height={95} />
                          </View>
                        )}
                    </Pressable>
                  );
                }}
              />
            </View>
          )}

          {!isLiveStreamPost && (
            <>
              {showLikeAnimation ? (
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 20,
                  }}
                >
                  <LottieView
                    key={likeAnimationKey}
                    source={require('../../../../assets/animation/heart.json')}
                    autoPlay
                    loop={false}
                    style={{ width: 180, height: 180 }}
                  />
                </View>
              ) : null}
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
                navigate={navigate}
              />
              <FeedItemDetailsBar
                loggedInUser={user}
                users={users}
                dispatch={dispatch}
                userId1={userId1}
                userId2={userId2}
                navigate={navigate}
                product={product}
                rating={ratingData?.star ? ratingData?.star : rating}
                restaurantData={restaurantData}
                paddingBottom={canGoBack ? 30 : 12}
                userFirst={userFirst}
                userSecond={userSecond}
                subText={subText}
                caption={caption}
              />
              <FeedItemActionBar
                liked={liked}
                bookmarked={bookmarked}
                bookmarks={bookmarkCount}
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
                bottomOffset={actionBarBottomOffset}
              />
            </>
          )}
        </View>
      </GestureDetector>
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
