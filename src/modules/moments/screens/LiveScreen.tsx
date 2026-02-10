import {
  Animated,
  FlatList,
  Image,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import LiveRequest from '../components/LiveRequestModal';
import { ViewRanking } from '../components/ViewRanking';
import { ShareLive } from '../components/ShareLive';
import GoliveModal from '../components/GoliveModal';
import { useRoute } from '@react-navigation/native';
import { RtcSurfaceView } from 'react-native-agora';
import { appId } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import { BrowseItems } from '../components/BrowseItems';
import SendFruit from '../components/SendFruit';
import { toast } from 'sonner-native';
import Share from '../../../../assets/svg/Share.svg';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';
import Live from '../../../../assets/svg/Video.svg';
import Gift from '../../../../assets/svg/Gift.svg';
import Mic from '../../../../assets/svg/Mic.svg';
import Video from '../../../../assets/svg/VideoLive.svg';
import SendIcon from '../../../../assets/svg/sendIcon.svg';
import CowriesSmall from '../../../../assets/svg/CowriesSmall.svg';
import Union from '../../../../assets/svg/Union.svg';
import PlusSvg from '../../../../assets/svg/WhiteBgPlus.svg';
import HostModal from '../components/HostModal';
import RequestSentModal from '../components/RequestSentModal';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import CommentsActivity from '../components/CommentsActivity';
import GiftActivity from '../components/GiftActivity';
import Crown from '../../../../assets/svg/crown.svg';
import { setStreamToken } from '../../../store/golive';
import EmojiButton from '../components/EmojiButton';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Dimensions } from 'react-native';
import CardSheet from '../components/CardSheet';
import ReachargeSheet from '../components/RechargeSheet';
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import {
  useAgoraTokenMutation,
  useRemoveCoHostMutation,
} from '../../../services/golive/golive.mutation';
import { useLiveSessionCore } from '../live-core/hooks/useLiveSessionCore';

const LiveScreen = ({ navigation, route }: any) => {
  const { params }: any = useRoute();
  const { mainHost }: any = params || {};
  const foodeItem = route?.params?.foodeItem;
  const tokenOfAgora = route?.params?.tokenOfAgora;

  const [isVisibleLiveRequest, setIsVisibleLiveRequest] = React.useState(false);
  const [isViewRanking, setIsViewRanking] = React.useState(false);
  const [isFoodProductModal, setIsFoodProductModal] = React.useState(false);
  const [isLiveShare, setIsLiveShare] = React.useState(false);
  const [isGoLiveModal, setIsGoLiveModal] = React.useState(false);
  const [browseItemsModalVisible, setBrowseItemsModalVisible] = useState(false);
  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);
  const [inputFocus, setInputFocus] = useState(false);
  const [commentReply, setCommentReply] = useState<any>();
  const [handleInput, setHandleInput] = useState<any>();
  const inputRef = useRef<any>(null);
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [joinLiveModal, setJoinLiveModal] = useState<boolean>(false);
  const [requestSentModal, setRequestSentModal] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<any>('');
  const [isVisibleCardSheet, setIsVisibleCardSheet] = React.useState(false);
  const [isVisibleRechargeSheet, setIsVisibleRechargeSheet] = React.useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const translateYAnim = useRef(new Animated.Value(0)).current;
  const translateXAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [socketEmojiSource, setSocketEmojiSource] = useState<any>(null);
  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;

  const dispatch = useDispatch<any>();
  const { user }: any = useSelector(userSelector);
  const { channelName, streamToken } = useSelector((state: any) => state.goLive);

  const [followed, setFollowed] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;

  const { data: followersPayload } = useUserFollowersQuery(user?._id, !!user?._id);
  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const agoraTokenMutation = useAgoraTokenMutation();
  const removeCoHostMutation = useRemoveCoHostMutation();

  const initialRole = params?.isViewer ? 'viewer' : 'host';
  const initialToken =
    typeof tokenOfAgora === 'string' && tokenOfAgora.length
      ? tokenOfAgora
      : typeof streamToken === 'string' && streamToken.length
      ? streamToken
      : undefined;

  const isViewerRef = useRef(initialRole === 'viewer');

  const handleRequestEvent = useCallback((data: any) => {
    if (data && isViewerRef.current) {
      setRequestSentModal(true);
      setJoinLiveModal(false);
    }
  }, []);

  const handleCowriesEvent = useCallback((cowries: any) => {
    if (cowries?.message === 'Not enough cowries' && isViewerRef.current) {
      setIsVisibleCardSheet(true);
    }
  }, []);

  const requestAgoraToken = useCallback(
    async ({ channelName: requestedChannel, role, userId }: any) => {
      const response = await agoraTokenMutation.mutateAsync({
        channelName: requestedChannel,
        role,
        userId,
      });
      const token = response?.data?.token;
      if (typeof token === 'string' && token.length) {
        dispatch(setStreamToken(token));
        return token;
      }
      return undefined;
    },
    [agoraTokenMutation, dispatch]
  );

  const { state: sessionState, derived, commands } = useLiveSessionCore({
    appId,
    channelName,
    userId: user?._id,
    initialRole,
    initialToken,
    mode: 'casual',
    requestAgoraToken,
    onTokenUpdated: token => dispatch(setStreamToken(token)),
    callbacks: {
      onRequestCohost: handleRequestEvent,
      onCowries: handleCowriesEvent,
      onSessionError: (message: string) => {
        toast.error(message);
      },
    },
  });

  const isViewer = sessionState.role === 'viewer';
  isViewerRef.current = isViewer;

  const activityData = sessionState.activitiesPayload;
  const myAllActivityData = sessionState.activityFeed;
  const likeCount = sessionState.likeCount;
  const cowriesCount = sessionState.cowriesCount;
  const cowriesData = sessionState.snapshot?.cowriesByUserId;
  const hostId = sessionState.scoreUserId ?? derived.hostId;
  const isJoined = sessionState.isJoined;
  const remoteUids = sessionState.remoteUsers;
  const selectedRemoteUser = derived.selectedRemote;
  const isCameraEnabled = sessionState.isCameraEnabled;
  const isMicEnabled = sessionState.isMicEnabled;
  const streamEndedModal = sessionState.streamEnded;

  const dataForCohost = useMemo(
    () => ({
      host: derived.host,
      cohost: derived.cohosts.map(cohost => ({ user: cohost })),
      users: derived.viewers,
    }),
    [derived.cohosts, derived.host, derived.viewers]
  );

  const otherUserId = () => {
    const activity = activityData?.activities?.find((item: any) => item?.type === 'create');
    return activity?.user?._id;
  };

  useEffect(() => {
    const users =
      followersPayload?.data?.users ?? followersPayload?.data?.data ?? followersPayload?.data ?? [];

    if (!Array.isArray(users) || !users.length) return;

    const updatedData = users.map((item: any) => ({ ...item, isInvited: false }));
    dispatch({ type: 'goLive/setUserList', payload: updatedData });
  }, [dispatch, followersPayload]);

  useEffect(() => {
    const otherUser = otherUserId();
    if (otherUser && user?.followersCount) {
      const isFollowed =
        user?.followers?.find((followerId: string) => followerId === otherUser) !== undefined;
      setFollowed(isFollowed);
    }
  }, [activityData, user?.followers, user?.followersCount]);

  useEffect(() => {
    commands.refreshActivities();
  }, [commands, isViewer]);

  const leave = async (opts?: { navigateBack?: boolean }) => {
    try {
      await commands.leaveSession();
      dispatch({ type: 'goLive/setClearSendRequestList', payload: [] });

      if (opts?.navigateBack !== false) {
        if (navigation?.canGoBack?.()) navigation.goBack();
      }
    } catch (error) {
      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
    }
  };

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setInputFocus(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setInputFocus(false);
    });

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleDone = () => {
    Keyboard.dismiss();
  };

  const commentsReply = (reply: any) => {
    setCommentReply(reply);
    setInputFocus(true);
    inputRef.current?.focus();
  };

  const removeUserGuest = async (cohostId: string) => {
    try {
      const response: any = await removeCoHostMutation.mutateAsync({ channelName, cohostId });
      if (response?.statusCode === 200) {
        setRemoveGuest(false);
      }
    } catch (error) {
      console.log('removeUserGuest error', error);
    }
  };

  const callRequestForCohost = async () => {
    commands.requestJoinAsCohost();
  };

  const onClose = () => {
    setIsVisibleCardSheet(false);
    setIsVisibleRechargeSheet(true);
  };

  const handleCowriesStream = (gift: any) => {
    commands.sendCowries(gift, hostId);
  };

  const emojiMap = {
    heart_eyes: require('../../../../assets/images/love.png'),
    rofl: require('../../../../assets/images/laugh.png'),
    fire: require('../../../../assets/images/fire.png'),
    kiss: require('../../../../assets/images/kiss.png'),
    mute: require('../../../../assets/images/sound.png'),
    hands_up: require('../../../../assets/images/sound.png'),
    heart_hands: require('../../../../assets/images/heart.png'),
  };

  const startAnimation = (data: any) => {
    const randomX = Math.random() * (screenWidth - 50);
    setIsAnimating(true);
    Animated.parallel([
      Animated.timing(translateYAnim, {
        toValue: -screenHeight,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(translateXAnim, {
        toValue: randomX - screenWidth / 2,
        duration: 3000,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 3000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateYAnim.setValue(0);
      translateXAnim.setValue(0);
      opacityAnim.setValue(1);
      setIsAnimating(false);
    });

    if (data?.emoji) {
      // @ts-ignore
      setSocketEmojiSource(emojiMap[data.emoji]);
    }
  };

  const handleComments = () => {
    if (!handleInput?.trim?.()) return;
    commands.sendComment(handleInput);
    setHandleInput('');
  };

  const handleLike = () => {
    commands.sendLike();

    setIsLiked(true);
    Animated.sequence([
      Animated.timing(likeAnimation, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(likeAnimation, {
        toValue: 0,
        duration: 200,
        delay: 500,
        useNativeDriver: true,
      }),
    ]).start(() => setIsLiked(false));
  };

  const likeScale = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1.5],
  });

  const likeOpacity = likeAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const followUnfollowUser = async () => {
    const targetUserId: any = otherUserId();
    if (!targetUserId) return;
    try {
      await toggleFollowAsync({ userId: targetUserId, followed });
      setFollowed(prev => !prev);
    } catch (error) {
      console.log('followUnfollowUser error', error);
    }
  };

  const switchCamera = (value: boolean) => {
    commands.toggleCamera(value);
  };

  const switchMic = (value: boolean) => {
    commands.toggleMic(value);
  };
  return (
    <>
      <View className="flex-1 bg-black h-full w-full">
        {isJoined ? (
          <>
            {isViewer && remoteUids?.length !== 0 && selectedRemoteUser && (
              <React.Fragment key={selectedRemoteUser.uid}>
                <RtcSurfaceView canvas={{ uid: selectedRemoteUser.uid }} style={styles.videoView} />
              </React.Fragment>
            )}
            {!isViewer && (
              <>
                {selectedRemoteUser ? (
                  <React.Fragment key={selectedRemoteUser.uid}>
                    <RtcSurfaceView
                      canvas={{ uid: selectedRemoteUser.uid }}
                      style={styles.videoView}
                    />
                  </React.Fragment>
                ) : (
                  <React.Fragment key={0}>
                    {isCameraEnabled ? (
                      <RtcSurfaceView canvas={{ uid: 0 }} style={styles.videoView} />
                    ) : (
                      <View style={[styles.videoView, { backgroundColor: 'black' }]} />
                    )}
                  </React.Fragment>
                )}
              </>
            )}
          </>
        ) : null}

        <View className="py-8 px-5 flex-1">
          <View className="flex-row items-center justify-between">
            <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
              {activityData?.activities?.map((item: any) => {
                return (
                  item?.type === 'create' && (
                    <>
                      <View>
                        <Image
                          source={{ uri: item?.user?.photo }}
                          className="w-[29.28px] h-[29.28px] rounded-full"
                        />
                        {isViewer && !followed && (
                          <View className="absolute -bottom-2 left-[30%]">
                            <PlusSvg />
                          </View>
                        )}
                      </View>
                      {/* User1 */}
                      <View className="flex-row items-center ml-1">
                        <View className="mr-1">
                          <Crown />
                        </View>
                        <Text
                          className={`text-white text-[9.51px] ${
                            isViewer && 'ml-[5.72px]'
                          } text-center`}
                        >
                          {item?.user?.userName}
                        </Text>
                        {/* )
                        );
                      })} */}
                      </View>
                      {isViewer && !followed ? (
                        <TouchableOpacity
                          onPress={followUnfollowUser}
                          className="bg-[#52C3FF] ml-[5.72px] rounded-[24px] py-[4px] px-[10px]"
                        >
                          <Text className="font-medium text-[8px] text-white">Follow</Text>
                        </TouchableOpacity>
                      ) : (
                        <View />
                      )}
                    </>
                  )
                );
              })}
            </View>

            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center gap-1">
                {[...(dataForCohost?.users || []), ...(dataForCohost?.cohost || [])]
                  .slice(0, 2)
                  .map((item: any) => {
                    // users: { _id, photo }, cohost: { user: { _id, photo } }
                    const photoUri = item?.user?.photo || item?.photo;
                    return (
                      <Image
                        key={item?._id || item?.user?._id}
                        source={{ uri: photoUri }}
                        className="w-[25px] h-[25px] rounded-full"
                      />
                    );
                  })}
              </View>
              <TouchableOpacity
                onPress={() => {
                  // setIsViewRanking(true)
                }}
                className="w-[34px] h-[34px] items-center justify-center rounded-full bg-[#ffffff3b]"
              >
                <Text className="text-white">
                  {(dataForCohost?.users?.length || 0) + (dataForCohost?.cohost?.length || 0)}
                </Text>
              </TouchableOpacity>
              <Icons.CrossIcon
                color="#fff"
                onPress={() => {
                  if (isViewer) {
                    leave();
                  } else if (!isViewer && mainHost) {
                    setIsGoLiveModal(true);
                  } else {
                    leave();
                  }
                }}
              />
            </View>
          </View>
          <View className="flex-row items-center gap-4 pt-2 pl-2">
            <View className="flex-row items-center">
              <Union />
              <Text className="text-white ml-1 text-[12.88px] font-medium">
                {likeCount ? likeCount : 0}
              </Text>
            </View>
            <View className="flex-row items-center">
              <CowriesSmall />
              <Text className="text-white text-[12.88px] font-medium">
                {hostId ? cowriesData?.[hostId] ?? 0 : 0}
              </Text>
            </View>
          </View>

          <View className="justify-end flex-1 w-full">
            {/* Like Animation */}
            {isLiked && (
              <Animated.View
                style={{
                  position: 'absolute',
                  top: '30%',
                  left: '30%',
                  transform: [{ scale: likeScale }],
                  opacity: likeOpacity,
                  zIndex: 1000,
                }}
              >
                <AntDesign name="heart" color="red" size={80} />
              </Animated.View>
            )}
            {/* add comment Messaeg ui  */}
            {dataForCohost?.cohost?.length > 0 && (
              <View className="w-full absolute top-0">
                <ScrollView contentContainerStyle={{ alignItems: 'flex-end' }}>
                  <FlatList
                    data={
                      // Exclude the person currently shown in the main view to avoid
                      // duplicate RtcSurfaceView uids (Agora only renders one per uid)
                      [dataForCohost.host].concat(
                        dataForCohost.cohost?.map((cohost: any) => cohost.user) || []
                      ).filter((item: any) => {
                        // The main view shows selectedRemoteUser or current user's own camera
                        const mainViewUserId = selectedRemoteUser
                          ? selectedRemoteUser.userAccount
                          : user?._id;
                        return item?._id !== mainViewUserId;
                      })
                    }
                    keyExtractor={(item, index) => item?._id ?? `cohost-${index}`}
                    extraData={selectedRemoteUser}
                    renderItem={({ item }) => {
                      const remoteEntry = remoteUids?.find(
                        (r: any) => r?.userAccount === item?._id
                      );
                      const joinedUid =
                        item?._id === user?._id
                          ? 0
                          : typeof remoteEntry?.uid === 'number'
                          ? remoteEntry.uid
                          : undefined;
                      const cowriesCount = item?._id ? cowriesData?.[item?._id] || 0 : 0;
                      return (
                        <TouchableOpacity
                          onPress={() => {
                            if (item?._id === user?._id) {
                              commands.selectRemoteUid(undefined);
                            } else if (remoteEntry) {
                              commands.selectRemoteUid(remoteEntry.uid);
                            }
                            commands.setScoreUser(item?._id);
                          }}
                          style={{
                            width: 76,
                            height: 118,
                            borderRadius: 4,
                            overflow: 'hidden',
                            marginTop: 8,
                            borderWidth: 1,
                            borderColor: '#9CA3AF',
                          }}
                        >
                          {dataForCohost?.host?._id === user?._id && item?._id !== user?._id && (
                            <TouchableOpacity
                              onPress={() => {
                                setRemoveGuest(true);
                                setRemoveGuestId(item);
                                console.log('remove', item, removeGuestId);
                              }}
                              className="w-[15.64px] h-[15.64px] z-50 justify-center items-center absolute left-0 -top-1 border-[1.17px] border-[#292D32] bg-[#D9D9D9] rounded-full"
                            >
                              <View className="w-[6.26px] border-[1.17px] border-[#292D32]" />
                            </TouchableOpacity>
                          )}
                          {typeof joinedUid === 'number' ? (
                            <RtcSurfaceView
                              canvas={{ uid: joinedUid }}
                              style={{ width: 76, height: 118 }}
                            />
                          ) : (
                            <View style={{ width: 76, height: 118, backgroundColor: 'black' }} />
                          )}
                          {/* <View className="flex-row items-center absolute bottom-1" style={{ zIndex: 10 }}>
                            <CowriesSmall />
                            <Text className="text-white text-[10.39px] font-medium">
                              {cowriesCount}
                            </Text>
                          </View> */}
                        </TouchableOpacity>
                      );
                    }}
                  />
                </ScrollView>
              </View>
            )}
            <View className="mb-4 h-[50%]">
              {myAllActivityData && (
                <FlatList
                  style={{ width: SCREEN_WIDTH * (2 / 3) }}
                  data={myAllActivityData}
                  inverted
                  keyExtractor={(item, index) => item?.id ?? item?._id ?? `activity-${index}`}
                  renderItem={({ item }) => {
                    return item?.type === 'comment' ? (
                      <Comments item={item} commentsReply={commentsReply} />
                    ) : item.type === 'like' ? (
                      <CommentsActivity item={item} />
                    ) : item.type === 'gift' ? (
                      <GiftActivity item={item} />
                    ) : (
                      <></>
                    );
                  }}
                />
              )}
            </View>
            {isViewer && !inputFocus && (
              <View className="mb-4 flex-row items-center justify-between">
                <EmojiButton
                  source={require('../../../../assets/images/love.png')}
                  emoji={'heart_eyes'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/laugh.png')}
                  emoji={'rofl'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/fire.png')}
                  emoji={'fire'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/kiss.png')}
                  emoji={'kiss'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/sound.png')}
                  emoji={'mute'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/clap.png')}
                  emoji={'hands_up'}
                />
                <EmojiButton
                  source={require('../../../../assets/images/heart.png')}
                  emoji={'heart_hands'}
                />
              </View>
            )}
            {isAnimating && (
              <View style={styles.containerImage}>
                <Animated.View
                  style={[
                    styles.animatedImage,
                    {
                      transform: [{ translateY: translateYAnim }, { translateX: translateXAnim }],
                      opacity: opacityAnim,
                    },
                  ]}
                >
                  <Image source={socketEmojiSource} style={styles.staticImage} />
                </Animated.View>
              </View>
            )}
          </View>
        </View>

        <View className="flex-row px-5 pb-5 items-center justify-between bg-black z-50">
          {!inputFocus && (
            <TouchableOpacity
              disabled={!mainHost && !isViewer}
              onPress={() => (isViewer ? setJoinLiveModal(true) : setIsVisibleLiveRequest(true))}
            >
              <Live />
            </TouchableOpacity>
          )}

          <TextInput
            placeholder="Write comment"
            placeholderTextColor="gray"
            className={`text-[#C9CEDA] ${
              commentReply && 'text-[#C9CEDA] text-[10px] tracking-[0.5px]'
            } border w-[55%] ${
              inputFocus && 'w-full'
            } border-green-500 rounded-full px-6 py-3 mt-2`}
            onFocus={() => setInputFocus(true)}
            onBlur={() => setInputFocus(false)}
            onSubmitEditing={handleDone}
            returnKeyType="done"
            blurOnSubmit
            autoFocus
            ref={inputRef}
            value={
              // commentReply && `Reply to @${commentReply}`
              handleInput
            }
            onChangeText={setHandleInput}
          />
          {inputFocus && (
            <TouchableOpacity onPress={handleComments} className="absolute right-8 pb-5">
              <SendIcon />
            </TouchableOpacity>
          )}

          {!inputFocus && (
            <>
              <>
                {!isViewer ? (
                  <TouchableOpacity
                    onPress={() => {
                      switchCamera(!isCameraEnabled);
                    }}
                  >
                    {isCameraEnabled ? (
                      <FontAwesome name="video-camera" color="white" size={32} />
                    ) : (
                      <Video />
                    )}
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => handleCowriesStream('apple')}>
                    <AppleWithBg />
                  </TouchableOpacity>
                )}
              </>
              {!isViewer ? (
                <TouchableOpacity
                  onPress={() => {
                    switchMic(!isMicEnabled);
                  }}
                >
                  {isMicEnabled ? (
                    <Ionicons name="mic-circle-outline" color="white" size={35} />
                  ) : (
                    <Mic />
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => setIsVisibleSendFruit(true)}>
                  <Gift width={30} height={30} />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => setIsLiveShare(true)}>
                <Share />
              </TouchableOpacity>
            </>
          )}
        </View>

        <LiveRequest
          isVisibleLiveRequest={isVisibleLiveRequest}
          setIsVisibleLiveRequest={setIsVisibleLiveRequest}
        />
        <HostModal
          visible={removeGuest}
          onClose={setRemoveGuest}
          modalHeading="Remove guest"
          modalText={`Are you sure you want to remove ${removeGuestId?.userName} from this Live broadcast?`}
          buttonText="Cancel"
          buttonText1="Remove"
          onPressButton={() => setRemoveGuest(false)}
          onPressButton1={() => removeUserGuest(removeGuestId?._id)}
        />
        <ViewRanking isVisible={isViewRanking} setIsVisible={setIsViewRanking} />
        <ShareLive
          isVisible={isLiveShare}
          setIsVisible={setIsLiveShare}
          channelName={channelName}
        />
        <GoliveModal
          visible={isGoLiveModal}
          onClose={() => setIsGoLiveModal(false)}
          modalHeading="End Live"
          modalText="Are you sure you want to end this Live broadcast?"
          buttonText="Cancel"
          buttonText1="End"
          onPressButton={() => setIsGoLiveModal(false)}
          onPressButton1={() => leave()}
          buttonColor1="#FF3B30"
        />
        <GoliveModal
          visible={joinLiveModal}
          onClose={() => setJoinLiveModal(false)}
          modalHeading="Join Live"
          modalText="Your followers will be notified that you are going live"
          singleButtonText="Send Request"
          onPressSingleButton={callRequestForCohost}
        />
        <GoliveModal
          visible={streamEndedModal}
          onClose={() => {
            commands.acknowledgeStreamEnded();
            void leave({ navigateBack: true });
          }}
          modalHeading="Session Ended"
          modalText="The host has ended this live session."
          singleButtonText="OK"
          onPressSingleButton={() => {
            commands.acknowledgeStreamEnded();
            void leave({ navigateBack: true });
          }}
        />
        <RequestSentModal
          visible={requestSentModal}
          onClose={() => setRequestSentModal(false)}
          modalHeading="Request Sent"
          modalText="Your request has been sent."
          modalSubText="You will automatically join the live once your request is accepted."
          buttonText="RETURN"
          onPressButton={() => setRequestSentModal(false)}
        />
        <FoodProductModal
          foodData={foodeItem}
          visible={isFoodProductModal}
          setIsVisible={setIsFoodProductModal}
          removeMenu={() => {}}
          highlightMenu={() => {}}
        />
        <BrowseItems
          isVisible={browseItemsModalVisible}
          setIsVisible={setBrowseItemsModalVisible}
        />

        <SendFruit
          isVisibleSendFruit={isVisibleSendFruit}
          setIsVisibleSendFruit={setIsVisibleSendFruit}
          cowriesValue={cowriesCount ? cowriesCount : 0}
          handleCowriesStream={handleCowriesStream}
        />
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
      </View>
    </>
  );
};

export default LiveScreen;

const styles = StyleSheet.create({
  videoView: { width: sW, height: sH, position: 'absolute' },
  container: {
    position: 'absolute',
    right: 0,
    bottom: 40,
    zIndex: 1,

    // height: '80%',
  },
  arrowButton: {
    alignItems: 'center',
  },
  scrollContainer: {
    alignItems: 'center',
  },
  itemContainer: {
    width: 94.06,
    height: 150.49,
    borderWidth: 1,
    borderColor: 'white',
    alignItems: 'center',
    borderRadius: 7.32,
    marginBottom: 18.81,
  },
  image: {
    borderRadius: 7.32,
    width: '100%',
    height: '100%',
  },
  text: {
    color: '#FBFBFB',
    fontWeight: 'bold',
    fontSize: 14.02,
    position: 'absolute',
    top: '50%',
  },
  containerImage: {
    position: 'relative',
  },
  staticImage: {
    width: 30,
    height: 30,
  },
  animatedImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
