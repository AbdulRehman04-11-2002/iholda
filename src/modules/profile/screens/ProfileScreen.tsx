import React, { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, RefreshControl, Platform, useWindowDimensions } from 'react-native';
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
import { setRecordButtonFalse, setRecordButtonVisible } from '../../../store/uiSlice';
import { fetchChats, fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import { setUserInfo } from '../../../store/auth/userSlice';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import Icons from '../../../components/Icons';
import InlineVoiceRecorder from '../components/InlineVoiceRecorder';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import Screen from '../../../components/Screen';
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
  const { width: screenWidth } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [isInlineVoiceRecorderVisible, setIsInlineVoiceRecorderVisible] = useState(false);
  const { user } = useSelector(userSelector);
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
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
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
    dispatch(setRecordButtonVisible(true));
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
  const RenderedComponent =
    [
      <Profile
        description={data?.data.user?.bio ?? ''}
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

  if (currentUserQuery.isLoading && !data?.data?.user) {
    return (
      <Screen
        background="white"
        topInset="none"
        statusBarStyle="light-content"
        statusBarBackgroundColor="transparent"
      >
        <View className="flex-1 items-center justify-center bg-white" style={{ paddingBottom: 72 }}>
          <SearchingSvg width={stateIllustrationWidth} label="Loading profile..." />
        </View>
      </Screen>
    );
  }

  if ((currentUserQuery.isError || !data?.data?.user) && !currentUserQuery.isFetching) {
    return (
      <Screen
        background="white"
        topInset="none"
        statusBarStyle="light-content"
        statusBarBackgroundColor="transparent"
      >
        <View className="flex-1 items-center justify-center bg-white px-6" style={{ paddingBottom: 72 }}>
          <NoItemsFoundSvg width={stateIllustrationWidth} label="Unable to load profile" />
          <TouchableOpacity
            className="mt-5 px-4 py-2 bg-gray-200 rounded-full"
            onPress={() => refetch()}
          >
            <Text>Retry</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      background="white"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      <Animated.FlatList
        numColumns={4}
        ref={flatListRef}
        data={[RenderedComponent]}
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
            top={top}
          />
        }
      />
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
    </Screen>
  );
};

export default ProfileScreen;
