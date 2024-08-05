import {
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
import React, { useEffect, useRef, useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import LiveRequest from '../components/LiveRequestModal';
import { ViewRanking } from '../components/ViewRanking';
import { ShareLive } from '../components/ShareLive';
import GoliveModal from '../components/GoliveModal';
import { useRoute } from '@react-navigation/native';
// Import components for obtaining Android device permissions
import { PermissionsAndroid, Platform } from 'react-native';
// Import Agora SDK
import {
  ClientRoleType,
  createAgoraRtcEngine,
  IRtcEngine,
  ChannelProfileType,
  AudienceLatencyLevelType,
  RtcSurfaceView,
} from 'react-native-agora';
import { appId, channelName, SPACING, token, uid } from '../../../utils/constants';
import { sH, sW } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Comments from '../components/Comments';
import FoodProductModal from '../components/FoodProductModal';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';
import { BrowseItems } from '../components/BrowseItems';
import { ProductDetailsModal } from '../components/ProductDetailsModal/ProductDetailsModal';
import SendFruit from '../components/SendFruit';
import { ShopIcon } from '../../../../assets';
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

const comments = [
  {
    id: '1',
    userName: 'You',
    text: 'Hi, I am going live. Join me!',
    image: require('../../../../assets/images/CommentUserAvatar.png'),
  },
  {
    id: '2',
    userName: 'Esher Howard',
    text: 'This is the second comment',
    image: require('../../../../assets/images/CommentUserAvatar1.png'),
  },
  {
    id: '3',
    userName: 'Jerome Bell',
    slogan: 'Liked the live',
    image: require('../../../../assets/images/heart_.png'),
  },
  {
    id: '4',
    userName: 'Jerome Bell',
    text: 'This is the third comment',
    image: require('../../../../assets/images/girl-image.png'),
  },
  {
    id: '5',
    userName: 'Jerome Bell',
    slogan: 'Liked the live',
    image: require('../../../../assets/images/heart_.png'),
  },
  {
    id: '6',
    userName: 'Jerome Bell',
    slogan: 'Liked the live',
    image: require('../../../../assets/images/heart_.png'),
  },
];

let joinLiveUsers = [
  {
    id: '1',
    image: require('../../../../assets/images/user-join.png'),
    color: '#A9678A',
  },
  {
    id: '2',
    image: require('../../../../assets/images/user-join.png'),
    color: '#0584FA',
  },
  {
    id: '3',
    image: require('../../../../assets/images/user-join.png'),
    color: '#FFFFFF',
  },
];
const LiveScreen = ({ navigation, route }: any) => {
  const { params } = useRoute();
  const foodeItem = route?.params?.foodeItem;
  const [isVisibleLiveRequest, setIsVisibleLiveRequest] = React.useState(false);
  const [isViewRanking, setIsViewRanking] = React.useState(false);
  const [isFoodProductModal, setIsFoodProductModal] = React.useState(false);
  const [isLiveShare, setIsLiveShare] = React.useState(false);
  const [isGoLiveModal, setIsGoLiveModal] = React.useState(false);
  const [browseItemsModalVisible, setBrowseItemsModalVisible] = useState(false);
  const [ProductDetailsModalVisible, setProductDetailsModalVisible] = useState(false);

  const [isVisibleSendFruit, setIsVisibleSendFruit] = React.useState(false);

  const { isViewer }: any = params || {};
  const isHost = true; //route params
  //agora states
  const agoraEngineRef = useRef<IRtcEngine>(); // IRtcEngine instance
  const [isJoined, setIsJoined] = useState(false); // Whether the local user has joined the channel
  const [remoteUid, setRemoteUid] = useState(0); // Remote user UID
  const [message, setMessage] = useState(''); // User prompt message
  const [inputFocus, setInputFocus] = useState(false);
  const [commentReply, setCommentReply] = useState<any>();
  const [handleInput, setHandleInput] = useState<any>();
  const [showAll, setShowAll] = useState(false);
  const inputRef = useRef<any>(null);
  const [isBackground, setIsBackground] = useState<any>('');
  const [removeGuest, setRemoveGuest] = useState<boolean>(false);
  const [removeGuestId, setRemoveGuestId] = useState<string>('');
  console.log('🚀 ~ LiveScreen ~ isBackground:', isBackground);

  // Initialize the engine when starting the App
  useEffect(() => {
    setupVideoSDKEngineAndJoin();
    return () => {
      agoraEngineRef.current?.leaveChannel();
    };
  });

  const setupVideoSDKEngineAndJoin = async () => {
    await setupVideoSDKEngine();
    setTimeout(() => {
      join();
    }, 3000);
  };

  const setupVideoSDKEngine = async () => {
    try {
      // Create RtcEngine after checking and obtaining device permissions
      if (Platform.OS === 'android') {
        await getPermission();
      }
      agoraEngineRef.current = createAgoraRtcEngine();
      const agoraEngine = agoraEngineRef.current;

      //enable video
      agoraEngine.enableVideo();
      agoraEngineRef.current?.startPreview();

      // Register event callbacks
      agoraEngine.registerEventHandler({
        onJoinChannelSuccess: () => {
          showMessage('Successfully joined the channel: ' + channelName);
          setIsJoined(true);
        },
        onUserJoined: (_connection, Uid) => {
          showMessage('Remote user ' + Uid + ' has joined');
          setRemoteUid(Uid);
        },
        onUserOffline: (_connection, Uid) => {
          showMessage('Remote user ' + Uid + ' has left the channel');
          setRemoteUid(0);
        },
      });
      // Initialize the engine
      agoraEngine.initialize({
        appId: appId,
      });

      return;
    } catch (e) {
      console.log(e);
    }
  };

  // Define the join method called after clicking the join channel button
  const join = async () => {
    if (isJoined) {
      return;
    }
    try {
      // Set the channel profile type to live broadcasting after joining the channel
      agoraEngineRef.current?.setChannelProfile(ChannelProfileType.ChannelProfileLiveBroadcasting);
      // Call the joinChannel method to join the channel
      agoraEngineRef.current?.joinChannel(token, channelName, uid, {
        // Set the user role to broadcaster
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
        audienceLatencyLevel: AudienceLatencyLevelType.AudienceLatencyLevelUltraLowLatency,
      });
    } catch (e) {
      console.log(e);
    }
  };
  // Define the leave method called after clicking the leave channel button
  const leave = () => {
    try {
      // Call the leaveChannel method to leave the channel
      // agoraEngineRef.current?.leaveChannel();
      setRemoteUid(0);
      setIsJoined(false);
      showMessage('Left the channel');
    } catch (e) {
      console.log(e);
    }
  };

  // Display message
  function showMessage(msg: string) {
    setMessage(msg);
  }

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
    // Save the value to the state or perform any other actions needed
    console.log('Text input value:');
  };

  const commentsReply = (reply: any) => {
    console.log('🚀 ~ commentsReply ~ reply:', reply);
    setCommentReply(reply);
    setInputFocus(true); // Ensure input is focused when replying
    inputRef.current?.focus();
  };

  const removeUserGuest = (id: string) => {
    console.log('🚀 ~ removeUserGuest ~ id:', id);
    joinLiveUsers = joinLiveUsers.filter(item => item?.id !== id);
    console.log('🚀 ~ removeUserGuest ~ joinLiveUsers:', joinLiveUsers);
    setRemoveGuest(false);
  };
  return (
    <ImageBackground
      className="flex-1 bg-black h-full w-full"
      style={isBackground && { backgroundColor: isBackground }}
      source={isBackground && require('../../../../assets/images/user-join.png')}>
      {isJoined && (
        <React.Fragment key={0}>
          <RtcSurfaceView canvas={{ uid: 0 }} style={styles.videoView} />
        </React.Fragment>
      )}
      <>
        <View className="py-8 px-5 flex-1">
          <View className="flex-row items-center justify-between">
            <View className="min-w-[120px] h-[36] flex-row justify-between border border-white rounded-[29.49px] items-center px-1 bg-black">
              <View>
                <Image
                  source={require('../../../../assets/images/girl-image.png')}
                  className="w-[29.28px] h-[29.28px] rounded-full"
                />
                <View className="absolute -bottom-2 left-[30%]">
                  <PlusSvg />
                </View>
              </View>
              <Text className={`text-white text-[9.51px] ${isViewer && 'ml-[5.72px]'} text-center`}>
                User1
              </Text>
              {isViewer ? (
                <TouchableOpacity className="bg-[#52C3FF] ml-[5.72px] rounded-[24px] py-[4px] px-[10px]">
                  <Text className="font-medium text-[8px] text-white">Follow</Text>
                </TouchableOpacity>
              ) : (
                <View />
              )}
            </View>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center gap-1">
                <Image
                  source={require('../../../../assets/images/girl-image.png')}
                  className="w-[25px] h-[25px] rounded-full"
                />
                <Image
                  source={require('../../../../assets/images/girl-image.png')}
                  className="w-[25px] h-[25px] rounded-full"
                />
                <Image
                  source={require('../../../../assets/images/girl-image.png')}
                  className="w-[25px] h-[25px] rounded-full"
                />
              </View>
              <TouchableOpacity
                onPress={() => setIsViewRanking(true)}
                className="w-[34px] h-[34px] items-center justify-center rounded-full bg-[#ffffff3b]">
                <Text className="text-white">10</Text>
              </TouchableOpacity>
              <Icons.CrossIcon color="#fff" onPress={() => setIsGoLiveModal(true)} />
            </View>
          </View>
          <View className="flex-row items-center gap-4 pt-2 pl-2">
            <View className="flex-row items-center">
              <Union />
              <Text className="text-white ml-1 text-[12.88px] font-medium">140</Text>
            </View>
            <View className="flex-row items-center">
              <CowriesSmall />
              <Text className="text-white text-[12.88px] font-medium">140</Text>
            </View>
          </View>
          <View className="justify-end flex-1 w-full">
            {/* add comment Messaeg ui  */}
            {(isHost || isViewer) && (
              <View className="w-full absolute top-0">
                <ScrollView contentContainerStyle={{ alignItems: 'flex-end' }}>
                  <FlatList
                    data={joinLiveUsers}
                    keyExtractor={item => item?.id}
                    renderItem={({ item }) => {
                      return (
                        <TouchableOpacity
                          onPress={() => {
                            isViewer && setIsBackground(item?.color);
                          }}
                          className={`w-[76.08px] mt-2 h-[118.4px] rounded-[4px] justify-center items-center bg-[${item?.color}]`}>
                          {!isViewer && (
                            <TouchableOpacity
                              onPress={() => {
                                setRemoveGuest(true);
                                setRemoveGuestId(item?.id);
                              }}
                              className="w-[15.64px] h-[15.64px] z-50 justify-center items-center absolute left-0 -top-1  border-[1.17px] border-[#292D32] bg-[#D9D9D9] rounded-full">
                              <View className="w-[6.26px] border-[1.17px] border-[#292D32]" />
                            </TouchableOpacity>
                          )}
                          <Image source={item?.image} />
                          {isViewer && (
                            <View className="flex-row items-center absolute bottom-1">
                              <CowriesSmall />
                              <Text className="text-white text-[10.39px] font-medium">140</Text>
                            </View>
                          )}
                        </TouchableOpacity>
                      );
                    }}
                  />
                </ScrollView>
              </View>
            )}
            <View className="mb-4 h-[50%]">
              <FlatList
                style={{ width: SCREEN_WIDTH * (2 / 3) }}
                data={comments}
                keyExtractor={item => item.id}
                renderItem={({ item }) => <Comments item={item} commentsReply={commentsReply} />}
              />
            </View>

            {isViewer && !inputFocus && (
              <Text className="text-[#fff] text-10 mb-4 font-thin ">
                Price = £25/order + £3.5 Delivery fee
              </Text>
            )}

            {isViewer && !inputFocus && (
              <View className="mb-4 flex-row items-center justify-between">
                <Image source={require('../../../../assets/images/love.png')} />
                <Image source={require('../../../../assets/images/laugh.png')} />
                <Image source={require('../../../../assets/images/fire.png')} />
                <Image source={require('../../../../assets/images/kiss.png')} />
                <Image source={require('../../../../assets/images/sound.png')} />
                <Image source={require('../../../../assets/images/clap.png')} />
                <Image source={require('../../../../assets/images/heart.png')} />
              </View>
            )}
          </View>
        </View>
        <View className="flex-row px-5 pb-5 items-center justify-between bg-black z-50">
          {!inputFocus && (
            <TouchableOpacity onPress={() => setIsVisibleLiveRequest(true)}>
              <Live />
            </TouchableOpacity>
          )}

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
            value={commentReply && `Reply to @${commentReply}`}
            onChangeText={setHandleInput}
          />
          {inputFocus && (
            <View className="absolute right-8 pb-5">
              <SendIcon />
            </View>
          )}

          {!inputFocus && (
            <>
              <>
                {!isViewer ? (
                  <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Video />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => setIsVisibleSendFruit(true)}>
                    <AppleWithBg />
                  </TouchableOpacity>
                )}
              </>
              {!isViewer ? (
                <TouchableOpacity onPress={() => navigation.goBack()}>
                  <Mic />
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
      </>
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
      <ShareLive isVisible={isLiveShare} setIsVisible={setIsLiveShare} />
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
          navigation.goBack();
        }}
      />
      <FoodProductModal
        foodData={foodeItem}
        visible={isFoodProductModal}
        setIsVisible={setIsFoodProductModal}
      />
      <BrowseItems isVisible={browseItemsModalVisible} setIsVisible={setBrowseItemsModalVisible} />
      <ProductDetailsModal
        isVisible={ProductDetailsModalVisible}
        setIsVisible={setProductDetailsModalVisible}
      />
      <SendFruit
        isVisibleSendFruit={isVisibleSendFruit}
        setIsVisibleSendFruit={setIsVisibleSendFruit}
      />
    </ImageBackground>
  );
};

export default LiveScreen;

const getPermission = async () => {
  if (Platform.OS === 'android') {
    await PermissionsAndroid.requestMultiple([PermissionsAndroid.PERMISSIONS.RECORD_AUDIO]);
  }
};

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
