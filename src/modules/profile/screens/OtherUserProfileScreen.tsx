import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import {
  tokensSelector,
  userCommonInformationSelector,
  userSelector,
} from '../../../store/auth/userSelectors';

import ProfileHeader from '../components/ProfileHeader';
import Community from '../containers/Community';
import Profile from '../containers/Profile';
import Shared from '../containers/Shared';
import Api from '../../../services/Api';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SignInResponseType } from '../../../types/AuthTypes';
import { Slide } from '../containers/Slide';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  setRecordButtonFalse,
  setReelSelectedUserId,
  toggleRecordButtonVisibility,
} from '../../../store/uiSlice';
import { fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { Directions, FlingGestureHandler, State } from 'react-native-gesture-handler';
import CustomHeader from '../../../components/Header/CustomHeader';


const OtherUserProfileScreen = () => {
  const navigation = useNavigation();
  const { isRecordButtonVisible, otherUserProfileId } = useSelector(state => ({
    isRecordButtonVisible: state.ui.isRecordButtonVisible,
    otherUserProfileId: state.ui.otherUserProfileId,
  }));
  const tokenSelector = useSelector(tokensSelector);
  const activeY = useSharedValue(0);
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const flatListRef = useRef(null);
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  const [data, setData] = useState<SignInResponseType>();
  const [userNotFound, setUserNotFound] = useState(false);
  console.log(otherUserProfileId, 'otherUserProfileId');
  const getUser = async () => {
    try {
      const response = await fetch(Api.baseUrl + `user?userId=${otherUserProfileId}`, {
        method: 'GET',
        headers: { ...Api._getAuthorization() },
      });
      if (response.status === 404) {
        setUserNotFound(true);
        return;
      }
      if (response.status !== 200) return;
      const data = await response.json();
      console.log(data?.data?.user, 'Otherdata');
      setData(data);
      dispatch(setReelSelectedUserId(data?.data?.user));
    } catch (error) {
      console.log('🚀 ~ getUser ~ error:', error);
    }
  };

  useEffect(() => {
    if (isFocused) getUser();
  }, [isFocused]);

  useEffect(() => {
    if (index === 3) {
      dispatch(resetPagination('messages'));
      dispatch(toggleRecordButtonVisibility());
    } else {
      dispatch(setRecordButtonFalse());
    }
  }, [index]);

  useEffect(() => {
    const backAction = () => {
      if (index !== 0) {
        flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
        setIndex(0);
        return true;
      } else {
        navigation.goBack();
        return true;
      }
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, [index, navigation]);

  const { user } = useSelector(userSelector);

  const { navigate }: any = useNavigation();
  console.log(data, 'data');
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
          onPressMet={(data: any) => navigate('FeedDetailView', { item: data })}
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
        null, // Placeholder for index 2 to maintain correct indexing
        <Slide key={3} otherProfile={true} username={username} />,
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
      setIndex(prevIndex => Math.min(prevIndex + 1, 3));
    }
  };

  return (
    <FlingGestureHandler direction={Directions.RIGHT} onHandlerStateChange={onRightFling}>
      <FlingGestureHandler direction={Directions.LEFT} onHandlerStateChange={onLeftFling}>
        <View className="flex-1 bg-white">
          {userNotFound ? (
            <View className="flex-1 mx-6 my-3">
              <CustomHeader showBackIcon />
              <View className="flex-1 items-center justify-center mx-5">
                <Icon name="account-alert" size={55} color="red" />
                <Text className="text-lg text-center w-full mt-2 font-Regular">
                  User not found or the user has deleted their profile.
                </Text>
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
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 20,
              }}>
              <ActivityIndicator size="large" color="black" />
            </View>
          )}

          {isRecordButtonVisible && (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 0.8,
                borderColor: '#DDDDDD',
              }}>
              <TouchableOpacity
                className="w-[75px] h-[75px] bg-transparent border-4 border-black rounded-full flex items-center justify-center"
                onPress={() => navigation.navigate('SlideRecord')}>
                <View className="w-9 h-9 bg-red-500 rounded-full" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </FlingGestureHandler>
    </FlingGestureHandler>
  );
};

export default OtherUserProfileScreen;
