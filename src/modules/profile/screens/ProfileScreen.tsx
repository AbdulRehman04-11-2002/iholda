import React, { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Animated, {
  SlideInLeft,
  SlideInRight,
  SlideOutLeft,
  SlideOutRight,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import Screen from '../../../components/Screen';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import { fetchChats, resetPagination } from '../../../store/chat/chatSlice';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';
import { setUserInfo } from '../../../store/auth/userSlice';
import type { RootState } from '../../../store/store';
import {
  setOtherUserProfileId,
  setRecordButtonFalse,
  setReelSelectedUserId,
} from '../../../store/uiSlice';
import { setUser } from '../../../store/userDataSlice';
import type { ReelChatUserSummary } from '../../../types/ChatTypes';
import { units } from '../../../utils/helpers';
import ProfileHeader from '../components/ProfileHeader';
import Profile from '../containers/Profile';
import { Slide } from '../containers/Slide';
import { useCollapsibleProfileLayout } from '../hooks/useCollapsibleProfileLayout';

const SWIPE_TAB_THRESHOLD = 48;
const SWIPE_ENABLED_TABS = [0, 2];
const TAB_TRANSITION_DURATION = 220;
const COLLAPSED_HEADER_HEIGHT = units.vh * 16 + 16;
const BOTTOM_TAB_HEIGHT = units.vh * 8;
const HEADER_COLLAPSE_DISTANCE = units.vh * 40;

const selectChatPagination = (state: RootState) => ({
  currentPage: state.chat.chats.currentPage,
  totalPages: state.chat.chats.totalPages,
});

const ProfileScreen = ({ route }: any) => {
  const navigation: any = useNavigation();
  const { top } = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [tabTransitionDirection, setTabTransitionDirection] = useState<1 | -1>(1);
  const [hasAnimatedTabTransition, setHasAnimatedTabTransition] = useState(false);
  const { user } = useSelector(userSelector);
  const { username, avatar, joinedMonthAndYear } = useSelector(userCommonInformationSelector);
  const chatPagination = useSelector(selectChatPagination);
  const currentUserQuery = useCurrentUserProfileQuery();
  const isCurrentUser = route.params?.isCurrentUser ?? true;
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const activeTabRef = useRef(index);
  const data = currentUserQuery.data;
  const refetch = currentUserQuery.refetch;
  const avatarUri = typeof avatar === 'string' ? avatar : avatar?.mediaId ?? '';
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const tabContentMinHeight = Math.max(
    screenHeight - COLLAPSED_HEADER_HEIGHT - BOTTOM_TAB_HEIGHT,
    units.vh * 24
  );
  const {
    activeY,
    contentGesture,
    isHeaderCollapsed,
    requestHeaderExpand,
    setInnerAtTopState,
  } = useCollapsibleProfileLayout({
    collapseDistance: HEADER_COLLAPSE_DISTANCE,
    transitionDuration: TAB_TRANSITION_DURATION,
  });
  const innerScrollEnabled = isHeaderCollapsed;

  useEffect(() => {
    const nextUser = data?.data?.user;
    if (!nextUser) return;
    dispatch(setUserInfo({ ...nextUser }));
    dispatch(setUser(nextUser));
  }, [data?.data?.user?._id, dispatch]);

  useEffect(() => {
    activeTabRef.current = index;
  }, [index]);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    dispatch(setRecordButtonFalse());
    if (activeTabRef.current === 2) {
      dispatch(resetPagination('chats'));
      dispatch(fetchChats(1));
    }
    refetch();
  }, [dispatch, isFocused, refetch]);

  useEffect(() => {
    dispatch(setRecordButtonFalse());
    setInnerAtTopState(true);
    if (index === 2) {
      dispatch(resetPagination('chats'));
      dispatch(fetchChats(1));
    }
  }, [dispatch, index, setInnerAtTopState]);

  const handleEndReached = () => {
    if (chatPagination.currentPage >= chatPagination.totalPages) {
      return;
    }

    dispatch(fetchChats(chatPagination.currentPage + 1));
  };

  const handleSelectChat = (threadId: string, selectedUser: ReelChatUserSummary) => {
    dispatch(setReelSelectedUserId(selectedUser));
    dispatch(setOtherUserProfileId(selectedUser._id));
    navigation.navigate('OtherUserProfileMain', {
      profileUserId: selectedUser._id,
      initialTab: 'chat',
      chatThreadId: threadId,
    });
  };

  const setActiveTab = (nextIndex: number) => {
    if (nextIndex === index) {
      return;
    }

    setTabTransitionDirection(nextIndex > index ? 1 : -1);
    setHasAnimatedTabTransition(true);
    setIndex(nextIndex);
  };

  const onPressTabItem = (value: number) => () => {
    setActiveTab(value);
  };

  const handleHorizontalSwipe = (translationX: number) => {
    if (Math.abs(translationX) < SWIPE_TAB_THRESHOLD) {
      return;
    }

    const currentTabPosition = SWIPE_ENABLED_TABS.indexOf(index);
    if (currentTabPosition === -1) {
      return;
    }

    const nextTab = SWIPE_ENABLED_TABS[currentTabPosition + 1];
    if (translationX < 0 && nextTab !== undefined) {
      setActiveTab(nextTab);
      return;
    }

    const previousTab = SWIPE_ENABLED_TABS[currentTabPosition - 1];
    if (translationX > 0 && previousTab !== undefined) {
      setActiveTab(previousTab);
    }
  };

  const tabSwipeGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onEnd(event => {
      runOnJS(handleHorizontalSwipe)(event.translationX);
    });
  const combinedContentGesture = Gesture.Simultaneous(tabSwipeGesture, contentGesture);

  const renderedComponent =
    index === 2 ? (
      <Slide
        key={2}
        variant="list"
        contentMinHeight={tabContentMinHeight}
        scrollEnabled={innerScrollEnabled}
        onSelectChat={handleSelectChat}
        onInnerScrollStateChange={setInnerAtTopState}
        onRequestExpandHeader={requestHeaderExpand}
        onEndReached={handleEndReached}
      />
    ) : (
      <Profile
        description={data?.data?.user?.bio ?? ''}
        followers={
          data?.data?.user?.followersCount ? data?.data?.user?.followersCount?.toString() : '0'
        }
        cp={String(data?.data?.user?.cp ?? '0')}
        metPeople={user?.metPeopleCount ? user.metPeopleCount.toString() : '0'}
        lastcp={String(data?.data?.user?.lastCp ?? '0')}
        metsUserId={data?.data?.user?._id}
        contentMinHeight={tabContentMinHeight}
        scrollEnabled={innerScrollEnabled}
        onInnerScrollStateChange={setInnerAtTopState}
        onRequestExpandHeader={requestHeaderExpand}
        key={0}
      />
    );

  const contentEntering = !hasAnimatedTabTransition
    ? undefined
    : tabTransitionDirection > 0
    ? SlideInRight.duration(TAB_TRANSITION_DURATION)
    : SlideInLeft.duration(TAB_TRANSITION_DURATION);
  const contentExiting = !hasAnimatedTabTransition
    ? undefined
    : tabTransitionDirection > 0
    ? SlideOutLeft.duration(TAB_TRANSITION_DURATION)
    : SlideOutRight.duration(TAB_TRANSITION_DURATION);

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
        <View
          className="flex-1 items-center justify-center bg-white px-6"
          style={{ paddingBottom: 72 }}
        >
          <NoItemsFoundSvg width={stateIllustrationWidth} label="Unable to load profile" />
          <TouchableOpacity
            className="mt-5 rounded-full bg-gray-200 px-4 py-2"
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
      <View className="flex-1 bg-white">
        <ProfileHeader
          navigation={navigation}
          navigate={navigation.push}
          onRevealHeader={requestHeaderExpand}
          user={user}
          isCurrentUser={isCurrentUser}
          avatar={avatarUri}
          activeY={activeY}
          username={username}
          activeIndex={index}
          invitedBy={user?.invitedBy}
          hederThumbnail={avatarUri}
          monthAndYear={joinedMonthAndYear}
          onPressTabItem={onPressTabItem}
          isFollowed={false}
          top={top}
        />
        <GestureDetector gesture={combinedContentGesture}>
          <Animated.View
            key={`profile-tab-${index}`}
            style={{ flex: 1, minHeight: tabContentMinHeight }}
            entering={contentEntering}
            exiting={contentExiting}
          >
            {renderedComponent}
          </Animated.View>
        </GestureDetector>
      </View>
    </Screen>
  );
};

export default ProfileScreen;
