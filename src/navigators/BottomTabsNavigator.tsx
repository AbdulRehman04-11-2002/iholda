import {
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import BottomNavigation from '../components/BottomNavigation';
import ActivityStackNavigator from '../modules/activity/ActivityStackNavigator';
import FeedStackNavigator from '../modules/feed/FeedStackNavigator';
import LeaderBoardStackNavigator from '../modules/leaderBoard/LeaderBoardStackNavigator';
import MomentsStackNavigator from '../modules/moments/MomentsStackNavigator';
import ProfileStackNavigator from '../modules/profile/ProfileStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import FeedMomentsSearchScreen from '../modules/feed/screens/FeedMomentsSearchScreen';
import { userSelector } from '../store/auth/userSelectors';
import { channelName } from '../utils/constants';
import React from 'react';
import { toast } from 'sonner-native';
import { setChannelName, setIsDeepLink, setStreamToken } from '../store/golive';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import JoinLiveModal from '../modules/moments/components/JoinLiveModal';
import { goLiveApi } from '../services/golive/golive.api';
import { getApiErrorMessage } from '../services/client/error';

const Tab = createBottomTabNavigator();

const commonOptions: BottomTabNavigationOptions = {
  lazy: true,
  headerShown: false,
};

function BottomTabsNavigator() {
  const { user } = useSelector(userSelector);
  const isRecordButtonVisible = useSelector(state => state.ui.isRecordButtonVisible);
  const { channelName, isDeepLink, streamRole } = useSelector((state: any) => state.goLive);
  const dispatch = useDispatch();
  let navigation: any = useNavigation();
  const agoraTokenMutation = useMutation({
    mutationFn: goLiveApi.agoraToken,
  });

  const isViewerLive = async (channelName: string, role: string) => {
    console.log('channelNamechannelName', channelName);
    const data = {
      channelName,
      role: role,
    };
    try {
      const response: any = await agoraTokenMutation.mutateAsync(data);
      console.log('🚀 ~ isViewerLive ~ response:', response);
      if (response?.statusCode === 200) {
        navigation.navigate('MomentsStackNav', {
          screen: 'LiveScreen',
          params: { isViewer: true },
        });
      }
      dispatch(setChannelName(channelName));
      dispatch(setStreamToken(response?.data?.token));
    } catch (error: any) {
      console.log('🚀 ~ isViewerLive ~ error:', error);
      const errorMessage = getApiErrorMessage(error);
      toast.error(errorMessage);
      return;
    }
  };
  React.useEffect(() => {
    if (channelName && isDeepLink) {
      void isViewerLive(channelName, 'subscriber').finally(() => {
        dispatch(setIsDeepLink(false));
      });
    }
  }, [channelName]);

  return (
    <>
      <Tab.Navigator
        screenOptions={commonOptions}
        tabBar={props => (
          <BottomNavigation user={user} isRecordButtonVisible={isRecordButtonVisible} {...props} />
        )}
      >
        <Tab.Screen name="FeedStack" component={FeedStackNavigator} />
        <Tab.Screen name="FeedMomentsSearch" component={FeedMomentsSearchScreen} />
        <Tab.Screen
          name="MomentsStack"
          options={{ headerShown: false }}
          component={MomentsStackNavigator}
        />
        <Tab.Screen name="ActivityStack" component={ActivityStackNavigator} />
        <Tab.Screen name="ProfileStack" component={ProfileStackNavigator} />
      </Tab.Navigator>
    </>
  );
}

export default BottomTabsNavigator;
