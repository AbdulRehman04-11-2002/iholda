import React, { memo, useEffect, useState, useRef } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BottomNavigationFilledIcons, BottomNavigationIcons } from '../../components/Icons';
import colors from '../../theme/colors';
import { units } from '../../utils/helpers';

import BottomNavigationItem from './BottomNavigationItem';
import socketService from '../../services/client/Socket';
import { useSelector } from 'react-redux';
import { restaurantReviewSelector, setSelectedPost } from '../../store/restaurant/restaurantSlice';
import { User } from '../../types/AuthTypes';
import { fetchChats, updateChatAndMoveToTop } from '../../store/chat/chatSlice';
import Sound from 'react-native-sound';
import { getAudioLink } from '../../modules/moments/helpers/imageHelpers';
import type { RootState } from '../../store/store';
import type { ReelChatThread } from '../../types/ChatTypes';
import { useAppDispatch } from '../../hooks/useAppDispatch';

Sound.setCategory('Playback');

interface ExtendedBottomTabBarProps extends BottomTabBarProps {
  user?: User;
  isRecordButtonVisible: boolean;
}

const BottomNavigation = ({
  navigation: { navigate, reset },
  state,
  user,
  isRecordButtonVisible,
}: ExtendedBottomTabBarProps) => {
  const [notifCount, setNotifCount] = useState(0);
  const routes = state?.routes[0]?.state?.routes;
  const activeRoute = routes ? routes[routes.length - 1].name : 'Another';
  const onPressNavigate = (screen: string) => () => navigate(screen);
  const dispatch = useAppDispatch();
  const { bottom } = useSafeAreaInsets();
  const { selectedPost } = useSelector(restaurantReviewSelector);
  const { chats } = useSelector((state: RootState) => state.chat);
  const totalUnread = chats.data.reduce((acc, chat) => acc + chat.unreadMessages, 0);
  const handleNewMessage = (newMessage: { data: ReelChatThread | ReelChatThread[] }) => {
    dispatch(updateChatAndMoveToTop(newMessage.data));
  };

  const playNotificationSound = async () => {
    try {
      const soundUrl = getAudioLink('82fdab05-eb3d-4fc7-8157-f5e2a908846f-notification.mp3');
      const sound = new Sound(soundUrl, '', error => {
        if (error) {
          console.error('Failed to load sound', error);
          return;
        }
        sound.setVolume(1.0);
        sound.play(success => {
          if (!success) {
            console.error('Playback failed');
          }
          sound.release();
        });
      });
    } catch (e) {
      console.error('Failed to play sound', e);
    }
  };

  useEffect(() => {
    if (!user?._id) return;

    socketService.emit('reel-chats');
    socketService.on(`reel-chats/${user._id}`, handleNewMessage);
    return () => {
      socketService.removeListener(`reel-chats/${user._id}`, handleNewMessage);
    };
  }, [user?._id]);

  useEffect(() => {
    dispatch(fetchChats(1));
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = () => {
    socketService.emit(`reel-chats`);
  };

  useEffect(() => {
    const handleNotificationsCount = async ({ data }: { data?: number }) => {
      setNotifCount(prevCount => {
        if (data && data > prevCount) {
          playNotificationSound();
        }
        return data ?? 0;
      });
    };

    socketService.on(`getNotificationsCount/${user?._id}`, handleNotificationsCount);

    return () => {
      socketService.removeListener(`getNotificationsCount/${user?._id}`, handleNotificationsCount);
    };
  }, [user?._id]);

  if (isRecordButtonVisible || activeRoute === 'FeedMomentsSearch') return null;

  return (
    <View className="border-t-b1 border-t-gray-200 bg-white" style={{ height: units.vh * 8 }}>
      <View
        className="pt-4 px-4 flex-row justify-between"
        style={{
          paddingBottom: Platform.select({
            android: bottom + 16,
            ios: bottom === 0 ? bottom + 16 : bottom,
          }),
        }}
      >
        {state?.routeNames.map((route, index) => {
          const isActive = state.index === index;
          console.log(route, 'route');
          const isRouteScreen = state.routes[state.index].state?.index === 0;
          const Icon = isActive ? BottomNavigationFilledIcons[route] : BottomNavigationIcons[route];

          return (
            <BottomNavigationItem
              key={route}
              notifCount={route !== 'ActivityStack' ? undefined : notifCount}
              messageIcon={route === 'ProfileStack' && totalUnread > 0 ? true : undefined}
              onPress={() => {
                console.log('🚀 ~ {state?.routeNames.map ~ route:', route);
                if (route === 'MomentsStack') {
                  return onPressNavigate('MomentsStackNav')();
                }
                if (route === 'FeedStack' && selectedPost && Object.keys(selectedPost).length > 0) {
                  dispatch(setSelectedPost({ video: null, rating: null }));
                  reset({
                    index: 0,
                    routes: [{ name: 'BottomTabs' }],
                  });
                  return;
                }

                onPressNavigate(route)();
                const subState = state.routes[state.index].state;

                if (isActive && subState && !isRouteScreen && subState?.routeNames?.[0]) {
                  navigate(subState?.routeNames?.[0]);
                }
              }}
              icon={<Icon user={user} color={isActive ? colors.altoGray : colors.black} />}
            />
          );
        })}
      </View>
    </View>
  );
};

export default memo(BottomNavigation);
