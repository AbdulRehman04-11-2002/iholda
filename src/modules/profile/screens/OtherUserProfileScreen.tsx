import { useEffect, useState } from 'react';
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
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import CustomHeader from '../../../components/Header/CustomHeader';
import Icons from '../../../components/Icons';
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

type OtherUserProfileRouteParams = {
  profileUserId?: string;
  initialTab?: 'profile' | 'chat';
  chatThreadId?: string;
};

const OtherUserProfileScreen = ({
  route,
}: {
  route?: { params?: OtherUserProfileRouteParams };
}) => {
  const navigation: any = useNavigation();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { isRecordButtonVisible, otherUserProfileId } = useSelector((state: RootState) => ({
    isRecordButtonVisible: state.ui.isRecordButtonVisible,
    otherUserProfileId: state.ui.otherUserProfileId,
  }));
  const { top } = useSafeAreaInsets();
  const [index, setIndex] = useState(0);
  const [tabTransitionDirection, setTabTransitionDirection] = useState<1 | -1>(1);
  const [hasAnimatedTabTransition, setHasAnimatedTabTransition] = useState(false);
  const [isInlineVoiceRecorderVisible, setIsInlineVoiceRecorderVisible] = useState(false);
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
    data && !userNotFound && !data?.data?.user?.deactivated
  );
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
    setHasAnimatedTabTransition(false);
    setTabTransitionDirection(1);
    setIndex(requestedInitialTab === 'chat' ? 2 : 0);
    setIsInlineVoiceRecorderVisible(false);
    resetLayout();
  }, [requestedInitialTab, resetLayout, resolvedProfileUserId]);

  useEffect(() => {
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

  const setActiveTab = (nextIndex: number) => {
    if (nextIndex === index) {
      return;
    }

    if (data?.data?.user?.deactivated && nextIndex !== 0) {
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
      scheduleOnRN(handleHorizontalSwipe, event.translationX);
    });
  const combinedContentGesture = Gesture.Simultaneous(tabSwipeGesture, contentGesture);

  const renderedComponent = data?.data?.user?.deactivated ? (
    <View key="deactivated" className="flex-1 items-center justify-center px-6">
      <Icon name="account-cancel" size={55} color="gray" />
      <Text className="mt-2 w-full text-center text-base font-Regular">
        This user has deactivated their account.
      </Text>
    </View>
  ) : index === 2 ? (
    <Slide
      key={2}
      variant="thread"
      username={username}
      reelId={activeChatThreadId}
      contentMinHeight={tabContentMinHeight}
      scrollEnabled={innerScrollEnabled}
      onInnerScrollStateChange={setInnerAtTopState}
      onRequestExpandHeader={requestHeaderExpand}
    />
  ) : (
    <Profile
      otherUser={data?.data?.user}
      userName={username}
      description={data?.data?.user?.bio ?? ''}
      followers={
        data?.data?.user?.followersCount ? data?.data?.user?.followersCount?.toString() : '0'
      }
      cp={String(data?.data?.user?.cp ?? '0')}
      metPeople={
        data?.data?.user?.metPeopleCount ? data?.data?.user?.metPeopleCount?.toString() : '0'
      }
      key={0}
      metsUserId={resolvedProfileUserId}
      lastcp={String(data?.data?.user?.lastCp ?? '0')}
      contentMinHeight={tabContentMinHeight}
      scrollEnabled={innerScrollEnabled}
      onInnerScrollStateChange={setInnerAtTopState}
      onRequestExpandHeader={requestHeaderExpand}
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
            onRevealHeader={requestHeaderExpand}
            navigation={navigation}
            navigate={navigation.push}
            user={data?.data?.user}
            top={top}
            avatar={avatarUri}
            activeY={activeY}
            username={username ?? ''}
            activeIndex={index}
            invitedBy={invitedBy}
            isCurrentUser={false}
            hederThumbnail={avatarUri}
            monthAndYear={joinedMonthAndYear}
            onPressTabItem={onPressTabItem}
            otherUserProfile={true}
            isFollowed={Boolean(data?.data?.isFollowing)}
          />
          <GestureDetector gesture={combinedContentGesture}>
            <Animated.View
              key={`other-user-profile-tab-${index}`}
              style={{ flex: 1, minHeight: tabContentMinHeight }}
              entering={contentEntering}
              exiting={contentExiting}
            >
              {renderedComponent}
            </Animated.View>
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
          {isInlineVoiceRecorderVisible ? (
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
