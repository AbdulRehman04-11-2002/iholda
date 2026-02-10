import {
  Animated,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import LiveRequest from '../components/LiveRequestModal';
import { ViewRanking } from '../components/ViewRanking';
import { ShareLive } from '../components/ShareLive';
import GoliveModal from '../components/GoliveModal';
import { useRoute } from '@react-navigation/native';
import { RtcSurfaceView } from 'react-native-agora';
import { appId, SPACING } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import SwipeButton from '../../../components/SwipeButton';
import { BrowseItems } from '../components/BrowseItems';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import SendFruit from '../components/SendFruit';
import { CommentsBubble, ShopIcon } from '../../../../assets';
import Share from '../../../../assets/svg/Share.svg';
import AppleWithBg from '../../../../assets/svg/ApplewithBg.svg';
import Mic from '../../../../assets/svg/Mic.svg';
import Video from '../../../../assets/svg/VideoLive.svg';
import Inventory from '../../../../assets/svg/Inventory.svg';
import Sales from '../../../../assets/svg/Sales.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import SendIcon from '../../../../assets/svg/sendIcon.svg';
import HostModal from '../components/HostModal';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { setStreamToken } from '../../../store/golive';
import PlusSvg from '../../../../assets/svg/WhiteBgPlus.svg';
import Crown from '../../../../assets/svg/crown.svg';
import CowriesSmall from '../../../../assets/svg/CowriesSmall.svg';
import Union from '../../../../assets/svg/Union.svg';
import CommentsActivity from '../components/CommentsActivity';
import GiftActivity from '../components/GiftActivity';
import { SellBrowseModal } from '../components/SellBrowseModal';
import { toast } from 'sonner-native';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import { useAgoraTokenMutation } from '../../../services/golive/golive.mutation';
import { useLiveSessionCore } from '../live-core/hooks/useLiveSessionCore';
import { useSellLiveMenuSession } from '../live-core/hooks/useSellLiveMenuSession';

const SellLiveScreen = ({ navigation, route }: any) => {
  const { params }: any = useRoute();
  const menuID = route?.params?.menuID;
  const tokenOfAgora = route?.params?.tokenOfAgora;
  const { data } = useRestaurantMenuQuery(menuID);
  const menus = data?.data?.products || [];

  const isSeller = true;
  const [isVisibleLiveRequest, setIsVisibleLiveRequest] = React.useState(false);
  const [isViewRanking, setIsViewRanking] = React.useState(false);
  const [isFoodProductModal, setIsFoodProductModal] = React.useState(false);
  const [isLiveShare, setIsLiveShare] = React.useState(false);
  const [isGoLiveModal, setIsGoLiveModal] = React.useState(false);
  const [browseItemsModalVisible, setBrowseItemsModalVisible] = useState(false);
  const [isBrowseModal, setIsBrowseModal] = useState(false);
  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);
  const [inputFocus, setInputFocus] = useState(false);
  const [commentReply, setCommentReply] = useState<any>();
  const [handleInput, setHandleInput] = useState<any>();
  const [ShowSwipeBtn, setShowSwipeBtn] = useState(!!isSeller);
  const inputRef = useRef<any>(null);
  const [isBackground] = useState<any>('');
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<any>('');
  const [followed, setFollowed] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState(false);
  const likeAnimation = useRef(new Animated.Value(0)).current;

  const { channelName, streamToken } = useSelector((state: any) => state.goLive);
  const { user }: any = useSelector(userSelector);
  const dispatch = useDispatch<any>();

  const { mutateAsync: toggleFollowAsync } = useToggleFollowUserMutation();
  const agoraTokenMutation = useAgoraTokenMutation();

  const initialRole = params?.isViewer ? 'viewer' : 'host';
  const initialToken =
    typeof tokenOfAgora === 'string' && tokenOfAgora.length
      ? tokenOfAgora
      : typeof streamToken === 'string' && streamToken.length
      ? streamToken
      : undefined;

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
    mode: 'sell',
    requestAgoraToken,
    onTokenUpdated: token => dispatch(setStreamToken(token)),
    callbacks: {
      onSessionError: (message: string) => {
        toast.error(message);
      },
    },
  });

  const {
    menus: allMenus,
    highlightMenuId,
    highlightedItem,
    removeMenu,
    highlightMenu,
    requestDisplayMenu,
  } = useSellLiveMenuSession({
    channelName,
    userId: user?._id,
    enabled: true,
  });

  const isViewer = sessionState.role === 'viewer';
  const isJoined = sessionState.isJoined;
  const remoteUids = sessionState.remoteUsers;
  const selectedRemoteUser = derived.selectedRemote;
  const activityData = sessionState.activitiesPayload;
  const myAllActivityData = sessionState.activityFeed;
  const likeCount = sessionState.likeCount;
  const cowriesCount = sessionState.cowriesCount;
  const cowriesData = sessionState.snapshot?.cowriesByUserId;
  const hostId = sessionState.scoreUserId ?? derived.hostId;
  const isMicEnabled = sessionState.isMicEnabled;
  const isCameraEnabled = sessionState.isCameraEnabled;
  const isStreamEndedModal = sessionState.streamEnded;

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
    const otherUser = otherUserId();
    if (otherUser && user?.followers) {
      const isFollowed =
        user.followers.find((followerId: string) => followerId === otherUser) !== undefined;
      setFollowed(isFollowed);
    }
  }, [activityData, user?.followers]);

  useEffect(() => {
    commands.refreshActivities();
    requestDisplayMenu();
  }, [commands, requestDisplayMenu, isViewer]);

  const leave = async (opts?: { navigateBack?: boolean }) => {
    try {
      await commands.leaveSession();
      dispatch({ type: 'goLive/setClearSendRequestList', payload: [] });

      if (opts?.navigateBack !== false && navigation?.canGoBack?.()) navigation.goBack();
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

  const removeUserGuest = (_id?: string) => {
    setRemoveGuest(false);
  };

  const handleCowriesStream = (gift: any) => {
    commands.sendCowries(gift, hostId);
  };

  const handleLike = () => {
    if (isLiked) return;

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

  const handleComments = () => {
    if (!handleInput?.trim?.()) return;

    commands.sendComment(handleInput);
    setHandleInput('');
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

  const switchMic = (value: boolean) => {
    commands.toggleMic(value);
  };

  const switchCamera = (value: boolean) => {
    commands.toggleCamera(value);
  };
  return (
    <ImageBackground
      className="flex-1 bg-black h-full w-full"
      style={isBackground ? { backgroundColor: isBackground } : { backgroundColor: 'transparent' }}
      source={isBackground && require('../../../../assets/images/user-join.png')}
    >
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
          <View className="flex-row items-center gap-4">
            <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
              {activityData?.activities?.map((item: any) => {
                console.log(item, 'ActivityData');
                return (
                  item?.type === 'create' && (
                    <>
                      <View>
                        <Image
                          source={{ uri: item?.user?.photo }}
                          className="w-[29.28px] h-[29.28px] rounded-full"
                        />
                        <View className="absolute -bottom-2 left-[30%]">
                          <PlusSvg />
                        </View>
                      </View>
                      {/* User1 */}
                      <View className="flex-row items-center ml-1">
                        <View className="mr-1">
                          <Crown />
                        </View>
                        {/* {activityData?.activities?.map((item: any) => {
                        return (
                          item?.type === 'create' && ( */}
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
            {isViewer && <ShoppingBag />}
          </View>
          <View className="flex-row items-center gap-2">
            <View className="flex-row items-center gap-1">
              {[...(dataForCohost?.users || []), ...(dataForCohost?.cohost || [])]
                ?.slice(0, 2)
                ?.map((item: any) => {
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
                } else if (!isViewer && isSeller) {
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
          {/* Co-host thumbnails on the right */}
          {dataForCohost?.cohost?.length > 0 && (
            <View className="w-full absolute top-0">
              <ScrollView contentContainerStyle={{ alignItems: 'flex-end' }}>
                <FlatList
                  data={
                    [dataForCohost.host].concat(
                      dataForCohost.cohost?.map((cohost: any) => cohost.user) || []
                    ).filter((item: any) => {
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
                        <View className="flex-row items-center absolute bottom-1" style={{ zIndex: 10 }}>
                          <CowriesSmall />
                          <Text className="text-white text-[10.39px] font-medium">
                            {cowriesCount}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                />
              </ScrollView>
            </View>
          )}
          {isSeller && (
            <ProductsVerticalList
              setIsFoodProductModal={setIsFoodProductModal}
              foodItem={allMenus}
              inputFocus={inputFocus}
              isSeller={isSeller}
              btnText={isViewer ? 'Items' : 'Inventory'}
              highlightMenuId={highlightMenuId}
              isViewer={isViewer}
              navigation={navigation}
              highlightedItem={highlightedItem}
              chanelName={channelName}
            />
          )}
          {/* add comment Messaeg ui  */}
          <View className="mb-4 h-[50%]">
            {myAllActivityData && (
              <FlatList
                style={{ width: SCREEN_WIDTH * (2 / 3) }}
                data={myAllActivityData}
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

          {isViewer && (
            <Text className="text-[#fff] text-10 mb-4 font-thin ">
              Price = £25/order + £3.5 Delivery fee
            </Text>
          )}
        </View>
      </View>
      <View className="flex-row px-5 pb-5 items-center justify-between bg-black z-50">
        {!isViewer ? (
          <>
            {!inputFocus && (
              <>
                <TouchableOpacity onPress={() => navigation.navigate('Sales')}>
                  <Sales />
                  <Text className="text-[10px] text-center  text-white tracking-[-0.43px]">
                    Sales
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsBrowseModal(true)}>
                  <Inventory />
                  <Text className=" text-[10px] text-center text-white tracking-[-0.43px]">
                    Inventory
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </>
        ) : (
          !inputFocus && (
            <>
              <TouchableOpacity
                onPress={() => {
                  setShowSwipeBtn(!ShowSwipeBtn);
                }}
              >
                <CommentsBubble width={30} height={30} />
                <Text className="text-white text-8">comment</Text>
              </TouchableOpacity>
            </>
          )
        )}

        {ShowSwipeBtn && isViewer ? (
          <SwipeButton
            onToggle={(state: boolean) => {
              //consider only true and neglect false
              if (!!state) {
                highlightMenuId
                  ? navigation.navigate('ProductDetailsModal', {
                      productId: highlightMenuId,
                      channelName,
                    })
                  : toast.error('No Item is displaying');
              }
            }}
          />
        ) : (
          <>
            <TextInput
              placeholder="Write comment"
              placeholderTextColor="gray"
              className={`text-[#C9CEDA] ${
                commentReply && 'text-[#C9CEDA] text-[10px] tracking-[0.5px]'
              } border w-[55%] ${inputFocus && 'w-full'} border-green-500 rounded-full px-6 py-3`}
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
            <>
              {inputFocus && (
                <TouchableOpacity onPress={handleComments} className="absolute right-8 pb-5">
                  <SendIcon />
                </TouchableOpacity>
              )}
            </>
          </>
        )}
        {isSeller && isViewer && (
          <TouchableOpacity onPress={() => setBrowseItemsModalVisible(true)}>
            <ShopIcon width={30} height={30} />
          </TouchableOpacity>
        )}

        {!isViewer ? (
          !inputFocus && (
            <>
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
            </>
          )
        ) : (
          <TouchableOpacity onPress={() => handleCowriesStream('apple')}>
            <AppleWithBg />
          </TouchableOpacity>
        )}
        {!inputFocus && (
          <TouchableOpacity onPress={() => setIsLiveShare(true)}>
            <Share />
          </TouchableOpacity>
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
        modalText="Are you sure you want to remove @username from this Live broadcast"
        // modalText2="Your followers will be notified that you are going live"
        buttonText="Cancel"
        buttonText1="Remove"
        // singleButton={true}
        onPressButton={() => setRemoveGuest(false)}
        onPressButton1={() => removeUserGuest(removeGuestId)}
      />
      <ViewRanking isVisible={isViewRanking} setIsVisible={setIsViewRanking} />
      <ShareLive channelName={channelName} isVisible={isLiveShare} setIsVisible={setIsLiveShare} />
      <GoliveModal
        visible={isGoLiveModal}
        onClose={() => setIsGoLiveModal(false)}
        modalHeading="End Live"
        modalText="Are you sure you want to end this Live broadcast?"
        buttonText="Cancel"
        buttonText1="End"
        onPressButton={() => setIsGoLiveModal(false)}
        onPressButton1={() => {
          leave();
        }}
        buttonColor1="#FF3B30"
      />
      <FoodProductModal
        foodData={allMenus}
        visible={isFoodProductModal}
        setIsVisible={setIsFoodProductModal}
        removeMenu={removeMenu}
        highlightMenu={highlightMenu}
      />
      <BrowseItems isVisible={browseItemsModalVisible} setIsVisible={setBrowseItemsModalVisible} />
      <SellBrowseModal
        menuID={menuID}
        menus={menus}
        isVisible={isBrowseModal}
        setIsVisible={setIsBrowseModal}
      />

      <SendFruit
        isVisibleSendFruit={isVisibleSendFruit}
        setIsVisibleSendFruit={setIsVisibleSendFruit}
        cowriesValue={cowriesCount ? cowriesCount : 0}
        handleCowriesStream={handleCowriesStream}
      />

      <GoliveModal
        visible={isStreamEndedModal}
        onClose={() => commands.acknowledgeStreamEnded()}
        modalHeading="Stream Ended"
        modalText="The host has ended this live broadcast"
        singleButtonText="OK"
        onPressSingleButton={() => {
          commands.acknowledgeStreamEnded();
          void leave({ navigateBack: true });
        }}
      />
    </ImageBackground>
  );
};

export default SellLiveScreen;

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
});

const ProductsVerticalList = ({
  inputFocus,
  isSeller,
  foodItem,
  setIsFoodProductModal,
  btnText,
  highlightMenuId,
  highlightedItem,
  isViewer,
  navigation,
  chanelName,
}: any) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const COMPONENT_WIDTH = SCREEN_WIDTH * (1 / 3) - SPACING;

  //functions
  const toogleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  //render functions
  const renderItem = ({ item, index, isDiplay = false }: any) => {
    return (
      <TouchableOpacity
        key={index}
        onPress={() => {
          if (isViewer) {
            navigation.navigate('ProductDetailsModal', {
              productId: item?._id,
              channelName: chanelName,
            });
          } else {
            setIsFoodProductModal(true);
          }
        }}
        style={{
          ...styles.itemContainer,
          ...(isDiplay && { borderWidth: 4, borderColor: '#00A423', marginBottom: 5 }),
        }}
      >
        <Image
          source={{
            uri: item?.variants?.[0]?.image?.[0] ?? 'https://i.ibb.co/TRtHRG3/Untitled.png',
          }}
          style={styles.image}
        />
        <Text style={styles.text}>{`00${index + 1}`}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <View
        style={{
          position: 'absolute',
          right: 0,
          zIndex: 2,
          height: isCollapsed ? (inputFocus ? '90%' : '70%') : '90%',
          bottom: 50,
        }}
      >
        <TouchableOpacity onPress={toogleCollapse} activeOpacity={0.7}>
          <View
            style={{
              backgroundColor: '#03A9F4',
              borderRadius: 50,
              borderWidth: 1,
              borderColor: '#fefefe',
              padding: 5,
            }}
          >
            <Text
              style={{
                color: '#fff',
                alignSelf: 'center',
              }}
            >
              {btnText}
            </Text>
          </View>
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <Entypo name={isCollapsed ? 'chevron-up' : 'chevron-down'} size={30} color="#fff" />
          </View>
        </TouchableOpacity>
        <FlatList
          style={{
            width: COMPONENT_WIDTH,
            height: '100%',
          }}
          contentContainerStyle={{
            alignContent: 'center',
            alignItems: 'center',
          }}
          data={foodItem}
          keyExtractor={item => item._id}
          renderItem={renderItem}
        />
        {isCollapsed && highlightedItem && (
          <View
            style={{
              paddingTop: SPACING / 2,
              width: COMPONENT_WIDTH,
              alignContent: 'center',
              alignItems: 'center',
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderTopColor: '#fff',
              borderBottomColor: '#fff',
              marginBottom: SPACING,
            }}
          >
            <Text
              style={{
                color: '#fff',
                alignSelf: 'center',
                fontSize: 10,
                fontStyle: 'italic',
                backgroundColor: '#000',
                marginBottom: SPACING / 2,
                paddingHorizontal: SPACING,
                paddingVertical: 3,
                borderRadius: 100,
              }}
            >
              Displaying
            </Text>
            {renderItem({ item: highlightedItem, index: 0, isDiplay: true })}
          </View>
        )}
      </View>
    </>
  );
};
