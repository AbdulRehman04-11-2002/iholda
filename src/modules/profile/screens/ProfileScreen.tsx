import React, { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, RefreshControl, Platform } from 'react-native';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';
import type { RootState } from '../../../store/store';

import ProfileHeader from '../components/ProfileHeader';
import Community from '../containers/Community';
import Profile from '../containers/Profile';
import { setUser } from '../../../store/userDataSlice';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { Slide } from '../containers/Slide';
import { setRecordButtonFalse, toggleRecordButtonVisibility } from '../../../store/uiSlice';
import {
  fetchChats,
  fetchMessages,
  resetPagination,
  updateChatAndMoveToTop,
} from '../../../store/chat/chatSlice';
import { Directions, FlingGestureHandler, State } from 'react-native-gesture-handler';
import { setUserInfo } from '../../../store/auth/userSlice';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import Icons from '../../../components/Icons';
import InlineVoiceRecorder from '../components/InlineVoiceRecorder';
const selectChatPagination = (state: RootState) => ({
  currentPage: state.chat.chats.currentPage,
  totalPages: state.chat.chats.totalPages,
});

const selectMessagePagination = (state: RootState) => ({
  currentPage: state.chat.messages.currentPage,
  totalPages: state.chat.messages.totalPages,
});

const ProfileScreen = ({ route }: any) => {
  const navigation = useNavigation();
  const activeY = useSharedValue(0);
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isInlineVoiceRecorderVisible, setIsInlineVoiceRecorderVisible] = useState(false);
  const { user } = useSelector(userSelector);
  const invitedBy =
    !user?.invitedBy || typeof user.invitedBy === 'string'
      ? undefined
      : 'user' in user.invitedBy
      ? user.invitedBy.user.userName
      : user.invitedBy.userName;
  const { username, avatar, joinedMonthAndYear } = useSelector(userCommonInformationSelector);
  const currentUserQuery = useCurrentUserProfileQuery();
  const isCurrentUser = route.params?.isCurrentUser ?? true;
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const flatListRef = useRef(null);
  const chatPagination = useSelector(selectChatPagination);
  const messagePagination = useSelector(selectMessagePagination);
  const { isRecordButtonVisible, selectedUserData } = useSelector((state: RootState) => state.ui);
  const { currentPage, totalPages } = isRecordButtonVisible ? messagePagination : chatPagination;

  const data = currentUserQuery.data;
  const refetch = currentUserQuery.refetch;
  useEffect(() => {
    if (index === 2) {
      const fetchFunction = isRecordButtonVisible ? fetchMessages : fetchChats;
      const payload = isRecordButtonVisible
        ? { userId: selectedUserData._id, page: currentPage }
        : currentPage;
      dispatch(fetchFunction(payload));
    }
  }, [isRecordButtonVisible, selectedUserData?._id, index]);

  const handleEndReached = () => {
    if (currentPage < totalPages) {
      console.log('handleEndReached');
      const fetchFunction = isRecordButtonVisible ? fetchMessages : fetchChats;
      const payload = isRecordButtonVisible
        ? { userId: selectedUserData._id, page: currentPage + 1 }
        : currentPage + 1;
      dispatch(fetchFunction(payload));
    }
  };

  useEffect(() => {
    if (index === 2) {
      dispatch(resetPagination('messages'));
      dispatch(resetPagination('chats'));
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

  useEffect(() => {
    const nextUser = data?.data?.user;
    if (!nextUser) return;
    dispatch(setUserInfo({ ...nextUser }));
    dispatch(setUser(nextUser));
  }, [data?.data?.user?._id]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const handleRecordButtonShow = () => {
    dispatch(toggleRecordButtonVisibility());
  };
  const onPressTabItem = (value: number) => () => {
    setIndex(value);
  };

  const scrollHandler = useAnimatedScrollHandler(event => {
    activeY.value = event.contentOffset.y <= 0 ? 0 : event.contentOffset.y;
  });

  const handleRefresh = () => {
    setRefreshing(true);
    refetch().then(() => setRefreshing(false));
  };
  console.log(data?.data?.user?.followersCount, 'followersCount');
  const AgentRenderedComponent =
    [
      <Profile
        description={data?.data.user?.bio ?? ''}
        onPressMet={(data: any) => {
          const postId = data?._id ?? data?.post?._id ?? data?.entityDetails?._id;
          if (postId) navigation.navigate('FeedDetailView', { postId });
        }}
        followers={
          data?.data?.user?.followersCount ? data?.data?.user?.followersCount?.toString() : '0'
        }
        cp={data?.data?.user?.cp ? data?.data?.user?.cp : '0'}
        lastcp={data?.data?.user?.lastCp ? data?.data?.user?.lastCp : '0'}
        metPeople={user?.metPeopleCount ? user?.metPeopleCount?.toString() : '0'}
        key={0}
        metsUserId={data?.data?.user?._id}
        refreshing={refreshing}
      />,
      <Community cp={data?.data?.user?.cp ?? '0'} lastcp={data?.data?.user?.lastCp} key={1} />,
      <Slide key={2} />,
    ]?.[index] || [];
  console.log(data?.data, 'profile data');
  const RenderedComponent =
    [
      <Profile
        description={data?.data.user?.bio ?? ''}
        onPressMet={(data: any) => {
          const postId = data?._id ?? data?.post?._id ?? data?.entityDetails?._id;
          if (postId) navigation.navigate('FeedDetailView', { postId });
        }}
        followers={
          data?.data?.user?.followersCount ? data?.data?.user?.followersCount?.toString() : '0'
        }
        cp={data?.data?.user?.cp ? data?.data?.user?.cp : '0'}
        metPeople={user?.metPeopleCount ? user?.metPeopleCount?.toString() : '0'}
        lastcp={data?.data?.user?.lastCp ? data?.data?.user?.lastCp : '0'}
        metsUserId={data?.data?.user?._id}
        key={0}
      />,
      <Community
        cp={data?.data?.user?.cp ?? '0'}
        lastcp={data?.data?.user?.lastCp}
        key={1}
        flatListRef={flatListRef}
      />,
      <Slide key={2} handleRecordButtonShow={handleRecordButtonShow} />,
    ]?.[index] || [];

  const onRightFling = ({ nativeEvent }) => {
    if (nativeEvent.state === State.ACTIVE) {
      dispatch(setRecordButtonFalse());
      setIndex(prevIndex => Math.max(prevIndex - 1, 0));
    }
  };

  const onLeftFling = ({ nativeEvent }) => {
    if (nativeEvent.state === State.ACTIVE) {
      dispatch(setRecordButtonFalse());
      setIndex(prevIndex => Math.min(prevIndex + 1, 2));
    }
  };

  return (
    <View className="flex-1 bg-white">
      <FlingGestureHandler direction={Directions.RIGHT} onHandlerStateChange={onRightFling}>
        <FlingGestureHandler direction={Directions.LEFT} onHandlerStateChange={onLeftFling}>
          <Animated.FlatList
            numColumns={4}
            ref={flatListRef}
            data={[user?.isPlasticAgent ? AgentRenderedComponent : RenderedComponent]}
            onScroll={scrollHandler}
            stickyHeaderIndices={[0]}
            ListFooterComponent={<View className="h-10" />}
            nestedScrollEnabled={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
            className={'flex-1'}
            renderItem={({ item }) => item}
            ListHeaderComponent={
              <ProfileHeader
                navigation={navigation}
                navigate={navigation.push}
                flatListRef={flatListRef}
                user={user}
                verified={user?.basicVerification?.isVerified ?? false}
                top={top}
                isCurrentUser={isCurrentUser}
                avatar={avatar ?? ''}
                activeY={activeY}
                username={username}
                activeIndex={index}
                key={'profileHeader'}
                isAgent={user?.isPlasticAgent}
                invitedBy={user?.invitedBy}
                hederThumbnail={avatar ?? ''}
                monthAndYear={joinedMonthAndYear}
                onPressTabItem={onPressTabItem}
              />
            }
          />
        </FlingGestureHandler>
      </FlingGestureHandler>
      {isRecordButtonVisible && (
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 9,
            paddingBottom: Platform.select({
              android: 5,
              ios: 15,
            }),
            borderTopWidth: 0.7,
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
                <View className="w-8 h-8 bg-red-500 rounded-full" />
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
    </View>
  );
};

export default ProfileScreen;
