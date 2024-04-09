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
import { userSelector } from '../store/auth/userSelectors';

const Tab = createBottomTabNavigator();

const commonOptions: BottomTabNavigationOptions = {
  lazy: true,
  headerShown: false,
};

function BottomTabsNavigator() {
  const { user } = useSelector(userSelector);
  const isRecordButtonVisible = useSelector(state => state.ui.isRecordButtonVisible);
  return (
    <Tab.Navigator
      screenOptions={commonOptions}
      backBehavior="history"
      tabBar={props => (
        <BottomNavigation user={user} isRecordButtonVisible={isRecordButtonVisible} {...props} />
      )}>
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
  );
}

export default BottomTabsNavigator;
