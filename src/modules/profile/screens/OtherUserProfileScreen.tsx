import { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import CustomHeader from '../../../components/Header/CustomHeader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import Screen from '../../../components/Screen';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useUserProfileQuery } from '../../../services/profile/profile.query';
import { fetchMessages, resetPagination } from '../../../store/chat/chatSlice';
import type { RootState } from '../../../store/store';
import {
  setOtherUserProfileId,
  setRecordButtonFalse,
  setRecordButtonVisible,
  setReelSelectedUserId,
} from '../../../store/uiSlice';
import { units } from '../../../utils/helpers';
import InlineVoiceRecorder from '../components/InlineVoiceRecorder';
import ProfileHeader from '../components/ProfileHeader';
import Profile from '../containers/Profile';
import { Slide } from '../containers/Slide';
import { useCollapsibleProfileLayout } from '../hooks/useCollapsibleProfileLayout';
import { scheduleOnRN } from 'react-native-worklets';
import Ionicons from 'react-native-vector-icons/Ionicons';

const SWIPE_TAB_THRESHOLD = 48;
const SWIPE_ENABLED_TABS = [0, 2];
const TAB_TRANSITION_DURATION = 220;
const COLLAPSED_HEADER_HEIGHT = units.vh * 16 + 16;
const RECORDER_CONTROLS_HEIGHT = 100;
const HEADER_COLLAPSE_DISTANCE = units.vh * 40;
const SWIPE_TAB_PREVIEW_THRESHOLD = 0.22;
const TAB_PREVIEW_OFFSET = 160;

type OtherUserProfileRouteParams = {
  profileUserId?: string;
  initialTab?: 'profile' | 'chat';
  chatThreadId?: string;
};

const OtherUserProfileScreen = ({
  route,
  onRequestClose,
  showRecorderControls = true,
}: {
  route?: { params?: OtherUserProfileRouteParams };
  onRequestClose?: () => void;
  showRecorderControls?: boolean;
}) => {
  const navigation: any = useNavigation();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { isRecordButtonVisible, otherUserProfileId } = useSelector((state: RootState) => ({
    isRecordButtonVisible: state.ui.isRecordButtonVisible,
    otherUserProfileId: state.ui.otherUserProfileId,
  }));
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [visualIndex, setVisualIndex] = useState(0);
  const [isInlineVoiceRecorderVisible, setIsInlineVoiceRecorderVisible] = useState(false);
  const activeTabIndex = useSharedValue(index);
  const tabProgress = useSharedValue(0);
  const visualTabIndex = useSharedValue(index);
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const routeProfileUserId = route?.params?.profileUserId;
  const routeInitialTab = route?.params?.initialTab;
  const chatThreadId = route?.params?.chatThreadId;
  const resolvedProfileUserId = routeProfileUserId ?? otherUserProfileId ?? undefined;
  const requestedInitialTab = routeProfileUserId ? routeInitialTab : undefined;
  const activeChatThreadId = routeProfileUserId ? chatThreadId : undefined;
  const userQuery = useUserProfileQuery(resolvedProfileUserId);
  const data = userQuery.data;
  const avatarUri =
    typeof data?.data?.user?.photo === 'string'
      ? data?.data?.user?.photo
      : data?.data?.user?.photo?.mediaId ?? '';
  const userNotFound = (userQuery.error as any)?.response?.status === 404;
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const shouldShowRecorderControls = Boolean(
    showRecorderControls && data && !userNotFound && !data?.data?.user?.deactivated
  );
  const shouldRenderInlineVoiceRecorder =
    isFocused && index === 2 && isInlineVoiceRecorderVisible;
  const tabContentMinHeight = Math.max(
    screenHeight -
      COLLAPSED_HEADER_HEIGHT -
      (shouldShowRecorderControls ? RECORDER_CONTROLS_HEIGHT : 0),
    units.vh * 24
  );
  const {
    activeY,
    contentGesture,
    isHeaderCollapsed,
    requestHeaderExpand,
    resetLayout,
    setInnerAtTopState,
  } = useCollapsibleProfileLayout({
    collapseDistance: HEADER_COLLAPSE_DISTANCE,
    transitionDuration: TAB_TRANSITION_DURATION,
  });
  const innerScrollEnabled = isHeaderCollapsed;

  useEffect(() => {
    if (routeProfileUserId) {
      dispatch(setOtherUserProfileId(routeProfileUserId));
    }
  }, [dispatch, routeProfileUserId]);

  useEffect(() => {
    const nextIndex = requestedInitialTab === 'chat' ? 2 : 0;
    activeTabIndex.value = nextIndex;
    visualTabIndex.value = nextIndex;
    tabProgress.value = nextIndex === 2 ? 1 : 0;
    setIndex(nextIndex);
    setVisualIndex(nextIndex);
    setIsInlineVoiceRecorderVisible(false);
    resetLayout();
  }, [activeTabIndex, requestedInitialTab, resetLayout, resolvedProfileUserId, tabProgress, visualTabIndex]);

  useEffect(() => {
    activeTabIndex.value = index;
    visualTabIndex.value = index;
    setVisualIndex(index);
  }, [activeTabIndex, index, visualTabIndex]);

  useEffect(() => {
    if (!isFocused) {
      setIsInlineVoiceRecorderVisible(false);
      return;
    }

    if (isFocused && resolvedProfileUserId) {
      userQuery.refetch();
    }
  }, [isFocused, resolvedProfileUserId, userQuery.refetch]);

  useEffect(() => {
    if (data?.data?.user?._id && data?.data?.user?.userName) {
      dispatch(
        setReelSelectedUserId({
          _id: data.data.user._id,
          userName: data.data.user.userName,
          photo: avatarUri || undefined,
        })
      );
    }
  }, [avatarUri, data?.data?.user?._id, data?.data?.user?.userName, dispatch]);

  useEffect(() => {
    setInnerAtTopState(true);
    if (index === 2) {
      dispatch(resetPagination('messages'));
      dispatch(setRecordButtonVisible(true));
      if (resolvedProfileUserId) {
        dispatch(fetchMessages({ userId: resolvedProfileUserId, page: 1 }));
      }
    } else {
      dispatch(setRecordButtonFalse());
      setIsInlineVoiceRecorderVisible(false);
    }
  }, [dispatch, index, resolvedProfileUserId, setInnerAtTopState]);

  useEffect(() => {
    if (!isRecordButtonVisible) {
      setIsInlineVoiceRecorderVisible(false);
    }
  }, [isRecordButtonVisible]);

  useEffect(() => {
    return () => {
      dispatch(setRecordButtonFalse());
    };
  }, [dispatch]);

  const invitedBy = data?.data?.user?.invitedBy;
  const username = data?.data?.user?.userName;
  const dateString = data?.data?.user?.dateJoined;
  const joinedMonthAndYear =
    dateString && !Number.isNaN(new Date(dateString).valueOf())
      ? new Date(dateString).toLocaleString('default', {
          month: 'long',
          year: 'numeric',
        })
      : '';

  const updateVisualTab = useCallback((nextIndex: number) => {
    setVisualIndex(currentIndex => (currentIndex === nextIndex ? currentIndex : nextIndex));
  }, []);

  const setActiveTab = (nextIndex: number) => {
    if (nextIndex === index) {
      visualTabIndex.value = nextIndex;
      updateVisualTab(nextIndex);
      tabProgress.value = withTiming(nextIndex === 2 ? 1 : 0, {
        duration: TAB_TRANSITION_DURATION,
      });
      return;
    }

    if (data?.data?.user?.deactivated && nextIndex !== 0) {
      return;
    }

    if (nextIndex !== 2) {
      setIsInlineVoiceRecorderVisible(false);
    }

    activeTabIndex.value = nextIndex;
    visualTabIndex.value = nextIndex;
    updateVisualTab(nextIndex);
    setIndex(nextIndex);
    tabProgress.value = withTiming(nextIndex === 2 ? 1 : 0, {
      duration: TAB_TRANSITION_DURATION,
    });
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
        scheduleOnRN(updateVisualTab, nextVisualIndex);
      }
    })
    .onFinalize(event => {
      const currentTabPosition = SWIPE_ENABLED_TABS.indexOf(activeTabIndex.value);
      if (currentTabPosition === -1) {
        visualTabIndex.value = activeTabIndex.value;
        scheduleOnRN(updateVisualTab, activeTabIndex.value);
        tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
          duration: TAB_TRANSITION_DURATION,
        });
        return;
      }

      if (Math.abs(event.translationX) < SWIPE_TAB_THRESHOLD) {
        visualTabIndex.value = activeTabIndex.value;
        scheduleOnRN(updateVisualTab, activeTabIndex.value);
        tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
          duration: TAB_TRANSITION_DURATION,
        });
        return;
      }

      const nextTab = SWIPE_ENABLED_TABS[currentTabPosition + 1];
      if (event.translationX < 0 && nextTab !== undefined) {
        scheduleOnRN(setActiveTab, nextTab);
        return;
      }

      const previousTab = SWIPE_ENABLED_TABS[currentTabPosition - 1];
      if (event.translationX > 0 && previousTab !== undefined) {
        scheduleOnRN(setActiveTab, previousTab);
        return;
      }

      tabProgress.value = withTiming(activeTabIndex.value === 2 ? 1 : 0, {
        duration: TAB_TRANSITION_DURATION,
      });
      visualTabIndex.value = activeTabIndex.value;
      scheduleOnRN(updateVisualTab, activeTabIndex.value);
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

  return (
    <Screen
      background="white"
      topInset="none"
      statusBarStyle="light-content"
      statusBarBackgroundColor="transparent"
    >
      {userNotFound ? (
        <View className="mx-6 my-3 flex-1">
          <CustomHeader showBackIcon useSafeTopInset />
          <View className="mx-5 flex-1 items-center justify-center">
            <NoItemsFoundSvg
              width={stateIllustrationWidth}
              label="User not found or deleted profile"
            />
          </View>
        </View>
      ) : data ? (
        <View className="flex-1 bg-white">
          <ProfileHeader
            onPressBack={onRequestClose}
            onRevealHeader={requestHeaderExpand}
            navigation={navigation}
            navigate={navigation.push}
            user={data?.data?.user}
            top={top}
            avatar={avatarUri}
            activeY={activeY}
            username={username ?? ''}
            activeIndex={visualIndex}
            invitedBy={invitedBy}
            isCurrentUser={false}
            hederThumbnail={avatarUri}
            monthAndYear={joinedMonthAndYear}
            onPressTabItem={onPressTabItem}
            otherUserProfile={true}
            isFollowed={Boolean(data?.data?.isFollowing)}
          />
          <GestureDetector gesture={combinedContentGesture}>
            <View style={{ flex: 1, minHeight: tabContentMinHeight, overflow: 'hidden' }}>
              {data?.data?.user?.deactivated ? (
                <View className="flex-1 items-center justify-center px-6">
                  <Icon name="account-cancel" size={55} color="gray" />
                  <Text className="mt-2 w-full text-center text-base font-Regular">
                    This user has deactivated their account.
                  </Text>
                </View>
              ) : (
                <>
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
                      otherUser={data?.data?.user}
                      userName={username}
                      description={data?.data?.user?.bio ?? ''}
                      followers={
                        data?.data?.user?.followersCount
                          ? data?.data?.user?.followersCount?.toString()
                          : '0'
                      }
                      cp={String(data?.data?.user?.cp ?? '0')}
                      metPeople={
                        data?.data?.user?.metPeopleCount
                          ? data?.data?.user?.metPeopleCount?.toString()
                          : '0'
                      }
                      metsUserId={resolvedProfileUserId}
                      lastcp={String(data?.data?.user?.lastCp ?? '0')}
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
                      variant="thread"
                      username={username}
                      reelId={activeChatThreadId}
                      isActive={index === 2}
                      contentMinHeight={tabContentMinHeight}
                      scrollEnabled={innerScrollEnabled && index === 2}
                      onInnerScrollStateChange={setInnerAtTopState}
                      onRequestExpandHeader={requestHeaderExpand}
                    />
                  </Animated.View>
                </>
              )}
            </View>
          </GestureDetector>
        </View>
      ) : (
        <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
          {userQuery.isError ? (
            <View className="items-center px-5">
              <NoItemsFoundSvg width={stateIllustrationWidth} label="Unable to load profile" />
              <TouchableOpacity
                className="mt-5 rounded-full bg-gray-200 px-4 py-2"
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
      {shouldShowRecorderControls && (
        <View
          className="items-center justify-center border-t border-[#DDDDDD] bg-white"
          style={{
            borderTopWidth: 0.8,
            minHeight: RECORDER_CONTROLS_HEIGHT,
          }}
        >
          {shouldRenderInlineVoiceRecorder ? (
            <InlineVoiceRecorder onClose={() => setIsInlineVoiceRecorderVisible(false)} />
          ) : (
            <View className="flex-row items-center justify-center py-4">
              {/* Record Button */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('SlideRecord')}
                className="items-center justify-center rounded-full border-[4px] border-black h-[64px] w-[64px]"
              >
                <View className="h-[50px] w-[50px] rounded-full bg-black" />
              </TouchableOpacity>
              <View className="w-[70px]" />
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setIsInlineVoiceRecorderVisible(true)}
                className="items-center justify-center rounded-full bg-black h-[64px] w-[64px]"
              >
                <Ionicons name="mic-outline" color="#FFFFFF" size={24} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </Screen>
  );
};

export default OtherUserProfileScreen;
