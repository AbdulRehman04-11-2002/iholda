import { useEffect, useRef, useState } from 'react';
import { BackHandler, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';

import ProfileHeader from '../components/ProfileHeader';
import Community from '../containers/Community';
import Profile from '../containers/Profile';
import Shared from '../containers/Shared';
import Work from '../containers/Work';
import Wallet from '../containers/Wallet';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SignInResponseType } from '../../../types/AuthTypes';
import { Slide } from '../containers/Slide';
import {
  setRecordButtonFalse,
  setReelSelectedUserId,
  toggleRecordButtonVisibility,
} from '../../../store/uiSlice';
import { resetPagination } from '../../../store/chat/chatSlice';

const OtherUserProfileScreen = ({ route, navigation }: any) => {
  const isRecordButtonVisible = useSelector(state => state.ui.isRecordButtonVisible);
  const activeY = useSharedValue(0);
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const flatListRef = useRef(null);
  const dispatch = useDispatch();
  const isFocused = useIsFocused();
  // const { data, refetch } = useQuery(
  //   'otherUserProfile',
  //   () => Api.getUserProfile(route.params.userId),
  //   {
  //     refetchOnMount: false,
  //   },
  // );

  const [data, setData] = useState<SignInResponseType>();

  const getUser = async () => {
    try {
      const response = await fetch(Api.baseUrl + `user?userId=${route.params.userId}`, {
        method: 'GET',
        headers: Api._getAuthorization(Api.token),
      });
      if (response.status !== 200) return;

      const data = await response.json();

      setData(data);
      dispatch(setReelSelectedUserId(data.data.user));
    } catch (error) {
      console.log('🚀 ~ getRatings ~ error:', error);
    }
  };

  useEffect(() => {
    if (isFocused) getUser();
  }, [isFocused]);

  useEffect(() => {
    if (index === 3) {
      dispatch(resetPagination('messages'));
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

  const invitedBy = data?.data.user?.invitedBy;
  const username = data?.data?.user.userName;
  console.log(data?.data?.user.photo, 'photo');
  const avatar = data?.data?.user.photo?.mediaId;

  const dateString: any = data?.data?.user?.dateJoined;
  const date = new Date(dateString);

  const formattedDate = date.toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const joinedMonthAndYear = formattedDate;
  // const { joinedMonthAndYear } = useSelector(userCommonInformationSelector);

  const onPressTabItem = (value: number) => () => {
    setIndex(value);
  };

  const scrollHandler = useAnimatedScrollHandler(event => {
    activeY.value = event.contentOffset.y <= 0 ? 0 : event.contentOffset.y;
  });

  const RenderedComponent =
    [
      <Profile
        otherUser={true}
        userName={username}
        description={data?.data.user?.bio ?? ''}
        onPressMet={(data: any) => navigate('FeedDetailView', { item: data })}
        followers={
          data?.data?.user?.followers ? data?.data?.user?.followers?.length.toString() : '0'
        }
        impression="0"
        metPeople={
          data?.data?.user?.metPeopleCount ? data?.data?.user?.metPeopleCount?.toString() : '0'
        }
        key={0}
        metsUserId={data?.data?.user._id}
      />,
      <Community
        otherUser={true}
        cp={data?.data?.user?.cp}
        lastcp={data?.data?.user?.lastCp}
        key={1}
      />,
      // <Wallet key={2} />,
      <Shared
        userId={data?.data?.user._id ?? ''}
        userName={data?.data?.user.userName ?? ''}
        otherUserAvatar={data?.data?.user?.photo?.mediaId}
        loginUserId={user?._id ?? ''}
        key={2}
      />,
      <Slide key={3} otherProfile={true} username={username} />,
    ]?.[index] || [];

  return (
    <View className="flex-1 bg-white">
      {data ? (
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
              verified={data?.data?.user?.basicVerification?.isVerified ?? false}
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
            />
          }
        />
      ) : null}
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
  );
};

export default OtherUserProfileScreen;
