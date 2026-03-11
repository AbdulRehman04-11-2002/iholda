import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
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
const SWIPE_TAB_PREVIEW_THRESHOLD = 0.22;
const TAB_PREVIEW_OFFSET = 160;

const selectChatPagination = (state: RootState) => ({
  currentPage: state.chat.chats.currentPage,
  totalPages: state.chat.chats.totalPages,
});

const ProfileScreen = ({ route }: any) => {
  const navigation: any = useNavigation();
  const { top } = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [visualIndex, setVisualIndex] = useState(0);
  const { user } = useSelector(userSelector);
  const { username, avatar, joinedMonthAndYear } = useSelector(userCommonInformationSelector);
  const chatPagination = useSelector(selectChatPagination);
  const currentUserQuery = useCurrentUserProfileQuery();
  const isCurrentUser = route.params?.isCurrentUser ?? true;
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const activeTabRef = useRef(index);
  const activeTabIndex = useSharedValue(index);
  const tabProgress = useSharedValue(0);
  const visualTabIndex = useSharedValue(index);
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
    activeTabIndex.value = index;
    visualTabIndex.value = index;
    setVisualIndex(index);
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

  const animateToTab = (nextIndex: number) => {
    tabProgress.value = withTiming(nextIndex === 2 ? 1 : 0, {
      duration: TAB_TRANSITION_DURATION,
    });
  };

  const updateVisualTab = useCallback((nextIndex: number) => {
    setVisualIndex(currentIndex => (currentIndex === nextIndex ? currentIndex : nextIndex));
  }, []);

  const setActiveTab = (nextIndex: number) => {
    if (nextIndex === index) {
      visualTabIndex.value = nextIndex;
      updateVisualTab(nextIndex);
      animateToTab(nextIndex);
      return;
    }

    activeTabIndex.value = nextIndex;
    visualTabIndex.value = nextIndex;
    updateVisualTab(nextIndex);
    setIndex(nextIndex);
    animateToTab(nextIndex);
  };

  const onPressTabItem = (value: number) => () => {
    setActiveTab(value);
  };

  const tabSwipeGesture = Gesture.Pan()
    .activeOffsetX([-24, 24])
    .failOffsetY([-16, 16])
    .onUpdate(event => {
      const normalizedDistance = Math.min(Math.abs(event.translationX) / screenWidth, 1);
      let nextVisualIndex = activeTabIndex.value;

      if (activeTabIndex.value === 0) {
        tabProgress.value = event.translationX < 0 ? normalizedDistance : 0;
        nextVisualIndex =
          event.translationX < 0 && normalizedDistance >= SWIPE_TAB_PREVIEW_THRESHOLD ? 2 : 0;
      }

      if (activeTabIndex.value === 2) {
        tabProgress.value = event.translationX > 0 ? 1 - normalizedDistance : 1;
        nextVisualIndex =
          event.translationX > 0 && normalizedDistance >= SWIPE_TAB_PREVIEW_THRESHOLD ? 0 : 2;
      }

      if (visualTabIndex.value !== nextVisualIndex) {
        visualTabIndex.value = nextVisualIndex;
        runOnJS(updateVisualTab)(nextVisualIndex);
      }
    })
    .onFinalize(event => {
      const currentTabPosition = SWIPE_ENABLED_TABS.indexOf(activeTabIndex.value);
      if (currentTabPosition === -1) {
        visualTabIndex.value = activeTabIndex.value;
        runOnJS(updateVisualTab)(activeTabIndex.value);
        tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
          duration: TAB_TRANSITION_DURATION,
        });
        return;
      }

      if (Math.abs(event.translationX) < SWIPE_TAB_THRESHOLD) {
        visualTabIndex.value = activeTabIndex.value;
        runOnJS(updateVisualTab)(activeTabIndex.value);
        tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
          duration: TAB_TRANSITION_DURATION,
        });
        return;
      }

      const nextTab = SWIPE_ENABLED_TABS[currentTabPosition + 1];
      if (event.translationX < 0 && nextTab !== undefined) {
        runOnJS(setActiveTab)(nextTab);
        return;
      }

      const previousTab = SWIPE_ENABLED_TABS[currentTabPosition - 1];
      if (event.translationX > 0 && previousTab !== undefined) {
        runOnJS(setActiveTab)(previousTab);
        return;
      }

      tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
        duration: TAB_TRANSITION_DURATION,
      });
      visualTabIndex.value = activeTabIndex.value;
      runOnJS(updateVisualTab)(activeTabIndex.value);
    });
  const combinedContentGesture = Gesture.Simultaneous(tabSwipeGesture, contentGesture);

  const profileAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tabProgress.value, [0, 1], [1, 0], Extrapolation.CLAMP),
    transform: [
      {
        translateX: interpolate(
          tabProgress.value,
          [0, 1],
          [0, -TAB_PREVIEW_OFFSET],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

  const chatAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(tabProgress.value, [0, 1], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateX: interpolate(
          tabProgress.value,
          [0, 1],
          [TAB_PREVIEW_OFFSET, 0],
          Extrapolation.CLAMP
        ),
      },
    ],
  }));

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
          activeIndex={visualIndex}
          invitedBy={user?.invitedBy}
          hederThumbnail={avatarUri}
          monthAndYear={joinedMonthAndYear}
          onPressTabItem={onPressTabItem}
          isFollowed={false}
          top={top}
        />
        <GestureDetector gesture={combinedContentGesture}>
          <View style={{ flex: 1, minHeight: tabContentMinHeight, overflow: 'hidden' }}>
            <Animated.View
              pointerEvents={index === 0 ? 'auto' : 'none'}
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bottom: 0,
                  left: 0,
                  minHeight: tabContentMinHeight,
                },
                profileAnimatedStyle,
              ]}
            >
              <Profile
                description={data?.data?.user?.bio ?? ''}
                followers={
                  data?.data?.user?.followersCount
                    ? data?.data?.user?.followersCount?.toString()
                    : '0'
                }
                cp={String(data?.data?.user?.cp ?? '0')}
                metPeople={user?.metPeopleCount ? user.metPeopleCount.toString() : '0'}
                lastcp={String(data?.data?.user?.lastCp ?? '0')}
                metsUserId={data?.data?.user?._id}
                contentMinHeight={tabContentMinHeight}
                scrollEnabled={innerScrollEnabled && index === 0}
                onInnerScrollStateChange={setInnerAtTopState}
                onRequestExpandHeader={requestHeaderExpand}
              />
            </Animated.View>
            <Animated.View
              pointerEvents={index === 2 ? 'auto' : 'none'}
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bottom: 0,
                  left: 0,
                  minHeight: tabContentMinHeight,
                },
                chatAnimatedStyle,
              ]}
            >
              <Slide
                variant="list"
                isActive={index === 2}
                contentMinHeight={tabContentMinHeight}
                scrollEnabled={innerScrollEnabled && index === 2}
                onSelectChat={handleSelectChat}
                onInnerScrollStateChange={setInnerAtTopState}
                onRequestExpandHeader={requestHeaderExpand}
                onEndReached={handleEndReached}
              />
            </Animated.View>
          </View>
        </GestureDetector>
      </View>
    </Screen>
  );
};

export default ProfileScreen;
