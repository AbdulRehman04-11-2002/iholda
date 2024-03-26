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
import { useSelector } from 'react-redux';
import FeedMomentsSearchScreen from '../modules/feed/screens/FeedMomentsSearchScreen';

const Tab = createBottomTabNavigator();

const commonOptions: BottomTabNavigationOptions = {
  lazy: true,
  headerShown: false,
};

function BottomTabsNavigator() {
  const isRecordButtonVisible = useSelector(state => state.ui.isRecordButtonVisible);
  return (
    <Tab.Navigator
      screenOptions={commonOptions}
      tabBar={props => (
        <BottomNavigation isRecordButtonVisible={isRecordButtonVisible} {...props} />
      )}>
      <Tab.Screen name="FeedStack" component={FeedStackNavigator} />
      <Tab.Screen name="FeedMomentsSearch" component={FeedMomentsSearchScreen} />
      <Tab.Screen
        name="MomentsStack"
        options={{ gestureEnabled: false, headerShown: false }}
        component={MomentsStackNavigator}
      />
      <Tab.Screen name="ActivityStack" component={ActivityStackNavigator} />
      <Tab.Screen name="ProfileStack" component={ProfileStackNavigator} />
    </Tab.Navigator>
  );
}

export default BottomTabsNavigator;
