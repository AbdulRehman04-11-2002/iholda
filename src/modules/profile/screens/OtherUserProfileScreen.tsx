import { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';

import ProfileHeader from '../components/ProfileHeader';
import Community from '../containers/Community';
import Profile from '../containers/Profile';
import Shared from '../containers/Shared';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Slide } from '../containers/Slide';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Icons from '../../../components/Icons';
import {
  setRecordButtonFalse,
  setRecordButtonVisible,
  setReelSelectedUserId,
} from '../../../store/uiSlice';
import { fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { Directions, FlingGestureHandler, State } from 'react-native-gesture-handler';
import CustomHeader from '../../../components/Header/CustomHeader';
import { useUserProfileQuery } from '../../../services/profile/profile.query';
import InlineVoiceRecorder from '../components/InlineVoiceRecorder';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import Screen from '../../../components/Screen';

const OtherUserProfileScreen = () => {
  const navigation = useNavigation();
  const { width: screenWidth } = useWindowDimensions();
  const { isRecordButtonVisible, otherUserProfileId } = useSelector(state => ({
    isRecordButtonVisible: state.ui.isRecordButtonVisible,
    otherUserProfileId: state.ui.otherUserProfileId,
  }));
  const activeY = useSharedValue(0);
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [isInlineVoiceRecorderVisible, setIsInlineVoiceRecorderVisible] = useState(false);
  const flatListRef = useRef(null);
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  console.log(otherUserProfileId, 'otherUserProfileId');
  const userQuery = useUserProfileQuery(otherUserProfileId);
  const data = userQuery.data;
  const userNotFound = (userQuery.error as any)?.response?.status === 404;
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));

  useEffect(() => {
    if (isFocused) userQuery.refetch();
  }, [isFocused]);

  useEffect(() => {
    if (data?.data?.user) dispatch(setReelSelectedUserId(data.data.user));
  }, [data?.data?.user?._id]);

  useEffect(() => {
    if (index === 2) {
      dispatch(resetPagination('messages'));
      dispatch(setRecordButtonVisible(true));
    } else {
      dispatch(setRecordButtonFalse());
      setIsInlineVoiceRecorderVisible(false);
    }
  }, [index]);

  useEffect(() => {
    if (!isRecordButtonVisible) {
      setIsInlineVoiceRecorderVisible(false);
    }
  }, [isRecordButtonVisible]);

  const { user } = useSelector(userSelector);

  const { navigate }: any = useNavigation();
  const invitedBy = data?.data?.user?.invitedBy;
  const username = data?.data?.user?.userName;
  const avatar = data?.data?.user?.photo;
  const dateString: any = data?.data?.user?.dateJoined;
  const date = new Date(dateString);
  const formattedDate = date.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });
  const joinedMonthAndYear = formattedDate;

  useEffect(() => {
    const payload = { userId: otherUserProfileId, page: 1 };
    dispatch(fetchMessages(payload));
  }, [dispatch, isRecordButtonVisible, otherUserProfileId]);

  const onPressTabItem = (value: number) => () => {
    if (!data?.data?.user?.deactivated) {
      setIndex(value);
    }
  };

  const scrollHandler = useAnimatedScrollHandler(event => {
    activeY.value = event.contentOffset.y <= 0 ? 0 : event.contentOffset.y;
  });

  console.log(data?.data, 'data?.data');

  const RenderedComponent = data?.data?.user?.deactivated
    ? [
        <View key="deactivated" className="flex-1 items-center justify-center mt-28">
          <Icon name="account-cancel" size={55} color="gray" />
          <Text className="text-base text-center w-full mt-2 font-Regular">
            This user has deactivated their account.
          </Text>
        </View>,
      ]
    : [
        <Profile
          otherUser={data?.data?.user}
          userName={username}
          description={data?.data?.user?.bio ?? ''}
          followers={
            data?.data?.user?.followersCount ? data?.data?.user?.followersCount?.toString() : '0'
          }
          cp={data?.data?.user?.cp ? data?.data?.user?.cp : '0'}
          metPeople={
            data?.data?.user?.metPeopleCount ? data?.data?.user?.metPeopleCount?.toString() : '0'
          }
          key={0}
          metsUserId={otherUserProfileId}
          lastcp={data?.data?.user?.lastCp ? data?.data?.user?.lastCp : '0'}
        />,
        <Community
          otherUser={data?.data?.user}
          cp={data?.data?.user?.cp}
          lastcp={data?.data?.user?.lastCp}
          key={1}
        />,
        // <Shared
        //   userId={data?.data?.user?._id ?? ''}
        //   userName={data?.data?.user?.userName ?? ''}
        //   otherUserAvatar={data?.data?.user?.photo?.mediaId}
        //   loginUserId={user?._id ?? ''}
        //   key={2}
        // />,
        <Slide key={2} otherProfile={true} username={username} />,
      ]?.[index] || null;

  const onRightFling = ({ nativeEvent }: any) => {
    if (nativeEvent.state === State.ACTIVE && !data?.data?.user?.deactivated) {
      dispatch(setRecordButtonFalse());
      setIndex(prevIndex => Math.max(prevIndex - 1, 0));
    }
  };

  const onLeftFling = ({ nativeEvent }: any) => {
    if (nativeEvent.state === State.ACTIVE && !data?.data?.user?.deactivated) {
      dispatch(setRecordButtonFalse());
      setIndex(prevIndex => Math.min(prevIndex + 1, 2));
    }
  };

  return (
    <FlingGestureHandler direction={Directions.RIGHT} onHandlerStateChange={onRightFling}>
      <FlingGestureHandler direction={Directions.LEFT} onHandlerStateChange={onLeftFling}>
        <Screen
          background="white"
          topInset="none"
          statusBarStyle="light-content"
          statusBarBackgroundColor="transparent"
        >
          {userNotFound ? (
            <View className="flex-1 mx-6 my-3">
              <CustomHeader showBackIcon useSafeTopInset />
              <View className="flex-1 items-center justify-center mx-5">
                <NoItemsFoundSvg
                  width={stateIllustrationWidth}
                  label="User not found or deleted profile"
                />
              </View>
            </View>
          ) : data ? (
            <Animated.FlatList
              ref={flatListRef}
              numColumns={3}
              data={[RenderedComponent]}
              onScroll={scrollHandler}
              stickyHeaderIndices={[0]}
              ListFooterComponent={<View className="h-10" />}
              nestedScrollEnabled={false}
              className={'flex-1'}
              renderItem={({ item }) => item}
              ListHeaderComponent={
                <ProfileHeader
                  flatListRef={flatListRef}
                  navigation={navigation}
                  navigate={navigation.push}
                  user={data?.data?.user}
                  top={top}
                  avatar={avatar ?? ''}
                  activeY={activeY}
                  username={username ?? ''}
                  activeIndex={index}
                  key={'profileHeader'}
                  invitedBy={invitedBy}
                  isCurrentUser={false}
                  hederThumbnail={avatar ?? ''}
                  monthAndYear={joinedMonthAndYear}
                  onPressTabItem={onPressTabItem}
                  otherUserProfile={true}
                  isFollowed={data?.data?.isFollowing}
                />
              }
            />
          ) : (
            <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
              {userQuery.isError ? (
                <View className="items-center px-5">
                  <NoItemsFoundSvg width={stateIllustrationWidth} label="Unable to load profile" />
                  <TouchableOpacity
                    className="mt-5 px-4 py-2 bg-gray-200 rounded-full"
                    onPress={() => userQuery.refetch()}
                  >
                    <Text>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <SearchingSvg width={stateIllustrationWidth} label="Loading profile..." />
              )}
            </View>
          )}

          {isRecordButtonVisible && (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 0.8,
                borderColor: '#DDDDDD',
              }}
            >
              {isInlineVoiceRecorderVisible ? (
                <InlineVoiceRecorder onClose={() => setIsInlineVoiceRecorderVisible(false)} />
              ) : (
                <View className="flex-row items-center">
                  <TouchableOpacity
                    className="w-[75px] h-[75px] bg-transparent border-4 border-black rounded-full flex items-center justify-center"
                    onPress={() => navigation.navigate('SlideRecord')}
                  >
                    <View className="w-9 h-9 bg-red-500 rounded-full" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="w-[75px] h-[75px] bg-transparent border-2 border-black rounded-full flex items-center justify-center ml-4"
                    onPress={() => setIsInlineVoiceRecorderVisible(true)}
                  >
                    <Icons.CircleMicrophoneIcon color="#000" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </Screen>
      </FlingGestureHandler>
    </FlingGestureHandler>
  );
};

export default OtherUserProfileScreen;
