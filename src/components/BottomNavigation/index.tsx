import { memo, useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BottomNavigationFilledIcons, BottomNavigationIcons } from '../../components/Icons';
import colors from '../../theme/colors';
import { units } from '../../utils/helpers';

import BottomNavigationItem from './BottomNavigationItem';
import socketService from '../../services/Socket';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../store/auth/userSelectors';
import { restaurantReviewSelector, setSelectedPost } from '../../store/restaurant/restaurantSlice';
import { User } from '../../types/AuthTypes';
import { fetchChats, updateChatAndMoveToTop } from '../../store/chat/chatSlice';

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
  // console.log("🚀 ~ file: index.tsx:12 ~ BottomNavigation ~ state:", )
  // console.log("🚀 ~ file: index.tsx:12 ~ BottomNavigation ~ navigate:", navigate)
  const [notifCount, setNotifCount] = useState(0);
  // const { user } = useSelector(userSelector);
  const routes = state?.routes[0]?.state?.routes;
  const activeRoute = routes ? routes[routes.length - 1].name : 'Another';
  const onPressNavigate = (screen: string) => () => navigate(screen);
  const dispatch = useDispatch();
  const { bottom } = useSafeAreaInsets();
  const { selectedPost } = useSelector(restaurantReviewSelector);
  const { chats } = useSelector((state: any) => state.chat);
  const totalUnread = chats.data.reduce((acc, chat) => acc + chat.unreadMessages, 0);

  const handleNewMessage = newMessage => {
    console.log(newMessage, 'newMessage');
    dispatch(updateChatAndMoveToTop(newMessage.data));
  };

  useEffect(() => {
    socketService.emit('reel-chats');
    socketService.on(`reel-chats/${user._id}`, handleNewMessage);
    return () => {
      socketService.removeListener(`reel-chats/${user._id}`, handleNewMessage);
    };
  }, [user?._id]);

  useEffect(() => {
    dispatch(fetchChats());
    emitMessageStatusUpdate();
  }, []);

  const emitMessageStatusUpdate = () => {
    socketService.emit(`reel-chats`);
  };

  useEffect(() => {
    socketService.on(`getNotificationsCount/${user?._id}`, ({ data }) => {
      setNotifCount(data ?? 0);
    });
  }, []);

  if (
    isRecordButtonVisible ||
    activeRoute === 'Plastic' ||
    activeRoute === 'PlasticDeliveredDetails' ||
    activeRoute === 'FeedMomentsSearch'
  )
    return null;

  return (
    <View className="border-t-b1 border-t-gray-200 bg-white" style={{ height: units.vh * 8 }}>
      <View
        className="pt-4 px-4 flex-row justify-between"
        style={{
          paddingBottom: Platform.select({
            android: bottom + 16,
            ios: bottom === 0 ? bottom + 16 : bottom,
          }),
        }}>
        {state?.routeNames.map((route, index) => {
          const isActive = state.index === index;
          console.log(route, 'route');
          const isRouteScreen = state.routes[state.index].state?.index === 0;
          const Icon = isActive ? BottomNavigationFilledIcons[route] : BottomNavigationIcons[route];
          // return null;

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
