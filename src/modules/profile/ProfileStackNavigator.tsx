import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import OtherUserProfileScreen from './screens/OtherUserProfileScreen';
import ProfileScreen from './screens/ProfileScreen';
import { SlideRecordScreen } from './screens/SlideRecordScreen';
import Meetups from './screens/Meetups';
import Verification from './screens/Verification';
import CommunityWork from './screens/CommunityWork';
import Campaigns from './screens/Campaigns';
import Community from './containers/Community';

type ProfileStackParamList = {
  Profile: undefined;
  OtherUserProfile:
    | {
        profileUserId?: string;
        initialTab?: 'profile' | 'chat';
        chatThreadId?: string;
      }
    | undefined;
  SlideRecord: undefined;
  Followers: undefined;
  Meetups: undefined;
  Verification: undefined;
  CommunityWork: undefined;
  Campaigns: undefined;
  Community: undefined;
};

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

export default function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen options={commonOptions} name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen
        options={commonOptions}
        name="OtherUserProfile"
        component={OtherUserProfileScreen}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="SlideRecord"
        component={SlideRecordScreen}
      />
      <ProfileStack.Screen options={commonOptions} name="Meetups" component={Meetups} />
      <ProfileStack.Screen options={commonOptions} name="Verification" component={Verification} />
      <ProfileStack.Screen options={commonOptions} name="CommunityWork" component={CommunityWork} />
      <ProfileStack.Screen options={commonOptions} name="Campaigns" component={Campaigns} />
      <ProfileStack.Screen options={commonOptions} name="Community" component={Community} />
    </ProfileStack.Navigator>
  );
}
