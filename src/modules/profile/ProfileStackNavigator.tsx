import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import JobDashboardStackNavigator from '../../modules/jobDashboard/JobDashboardStackNavigator';

import CompletedJobDetailsScreen from './screens/CompletedJobDetailsScreen';
import MainProfessionProfileScreen from './screens/MainProfessionProfile';
import OtherUserProfileScreen from './screens/OtherUserProfileScreen';
import ProfileScreen from './screens/ProfileScreen';
import SideProfessionProfileScreen from './screens/SideProfessionProfile';
import FollowersScreen from './screens/FollowersScreen';
import { SlideRecordScreen } from './screens/SlideRecordScreen';
import PlasticRescue from './screens/PlasticRescue';
import Meetups from './screens/Meetups';
import Verification from './screens/Verification';
import CommunityWork from './screens/CommunityWork';
import Campaigns from './screens/Campaigns';
import PlasticConfirmationScreen from '../plastic/screens/PlasticConfirmationScreen';
import Community from './containers/Community';

export type ProfileStackParamList = {
  Profile: undefined;
  OtherUserProfile: undefined;
  AgentPlasticStack: undefined;
  JobDashboardStack: {
    screen?: 'JobDashboard' | 'PostedJob';
  };
  CompletedJobDetails: undefined;
  MainProfessionProfile: undefined;
  SideProfessionProfile: undefined;
  Followers: undefined;
  PlasticRescue: undefined;
  Meetups: undefined;
  Verification: undefined;
  CommunityWork: undefined;
  Campaigns: undefined;
  PlasticConfirmationScreen: undefined;
  Community: undefined;
};

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

const commonScreenOptions: NativeStackNavigationOptions = {
  animation: 'slide_from_right',
};

export default function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={commonScreenOptions}>
      <ProfileStack.Screen options={commonOptions} name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen
        options={commonOptions}
        name="OtherUserProfile"
        component={OtherUserProfileScreen}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="MainProfessionProfile"
        component={MainProfessionProfileScreen}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="SideProfessionProfile"
        component={SideProfessionProfileScreen}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="CompletedJobDetails"
        component={CompletedJobDetailsScreen}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="JobDashboardStack"
        component={JobDashboardStackNavigator}
      />
      <ProfileStack.Screen
        options={commonOptions}
        name="SlideRecord"
        component={SlideRecordScreen}
      />
      <ProfileStack.Screen options={commonOptions} name="PlasticRescue" component={PlasticRescue} />
      <ProfileStack.Screen
        options={commonOptions}
        name="PlasticConfirmation"
        component={PlasticConfirmationScreen}
      />
      <ProfileStack.Screen options={commonOptions} name="Meetups" component={Meetups} />
      <ProfileStack.Screen options={commonOptions} name="Verification" component={Verification} />
      <ProfileStack.Screen options={commonOptions} name="CommunityWork" component={CommunityWork} />
      <ProfileStack.Screen options={commonOptions} name="Campaigns" component={Campaigns} />
      <ProfileStack.Screen options={commonOptions} name="Community" component={Community} />
    </ProfileStack.Navigator>
  );
}
