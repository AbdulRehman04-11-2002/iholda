import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { SettingsOptionScreen } from './screens/SettingsOptionsScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { LanguageScreen } from './screens/LanguageScreen';
import { ManageAccountScreen } from './screens/ManageAccountScreen';
import { DeactivateAccountScreen } from './screens/DeactivateAccoutScreen';
import { FeedbackScreen } from './screens/FeedbackScreen';
import { ChangePinScreen } from './screens/ChangePinScreen';
import { SocialMediaScreen } from './screens/SocialMediaScreen';
import { ReferralScreen } from './screens/ReferralScreen';
import { TutorialScreen } from './screens/TutorialScreen';
import { MobileMoneyScreen } from './screens/MobileMoneyScreen';
import NameScreen from './screens/NameScreen';
import UsernameScreen from './screens/UsernameScreen';
import { AccountDeactivatedScreen } from './screens/AccountDeactivatedScreen';
import LocalCreatorScreen from './screens/LocalCreatorScreen';
import PaymentCompleted from './screens/PaymentCompleted';
import CreatorEarningSummary from './screens/CreatorEarningSummary';
import Earning from './screens/Earning';
import EarningDetail from './screens/EarningDetail';
import LinkedBusinesses from './screens/LinkedBusinesses';
import BusinessProfile from './screens/BusinessProfile';
import RequestBusinessSent from './screens/RequestBusinessSent';
import BusinessRequestAcceptAndReject from './screens/BusinessRequestAcceptAndReject';
import ScanDiscountCode from './screens/ScanDiscountCode';
import StartFreeTrial from './screens/StartFreeTrial';
import MetPeople from '../requestReference/screens/MetPeople';
import SearchBusiness from './screens/SearchBusiness';
import Balance from './screens/Balance';
import GiftingBalance from './screens/GiftingBalance';
import HistoryScreen from './screens/HistoryScreen';
import BalanceCalculatorScreen from './screens/BalanceCalculatorScreen';

export type SettingsStackParamList = {
  SettingsOption: undefined;
  EditProfile: undefined;
  Language: undefined;
  ManageAccount: undefined;
  DeactivateAccount: undefined;
  Feedback: undefined;
  ChangePin: undefined;
  SocialMedia: undefined;
  Referrals: undefined;
  Tutorial: undefined;
  MobileMoney: undefined;
  Name: undefined;
  Username: undefined;
  AccountDeactivated: undefined;
  LocalCreatorScreen: undefined;
  PaymentCompleted: undefined;
  CreatorEarningSummary: undefined;
  Earning: undefined;
  EarningDetail: undefined;
  LinkedBusinesses: undefined;
  BusinessProfile: undefined;
  RequestBusinessSent: undefined;
  BusinessRequestAcceptAndReject: undefined;
  ScanDiscountCode: undefined;
  StartFreeTrial: undefined;
  SearchBusiness: undefined;
  Balance: undefined;
  GiftingBalance: undefined;
  HistoryScreen: undefined;
  BalanceCalculatorScreen: undefined;
};

const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

const commonScreenOptions: NativeStackNavigationOptions = {
  animation: 'slide_from_right',
};

export default function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={commonScreenOptions}>
      <SettingsStack.Screen
        options={commonOptions}
        name="SettingsOption"
        component={SettingsOptionScreen}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="EditProfile"
        component={EditProfileScreen}
      />
      <SettingsStack.Screen options={commonOptions} name="Language" component={LanguageScreen} />
      <SettingsStack.Screen
        options={commonOptions}
        name="ManageAccount"
        component={ManageAccountScreen}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="DeactivateAccount"
        component={DeactivateAccountScreen}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="AccountDeactivated"
        component={AccountDeactivatedScreen}
      />
      <SettingsStack.Screen options={commonOptions} name="Feedback" component={FeedbackScreen} />
      <SettingsStack.Screen options={commonOptions} name="ChangePin" component={ChangePinScreen} />
      <SettingsStack.Screen
        options={commonOptions}
        name="SocialMedia"
        component={SocialMediaScreen}
      />
      <SettingsStack.Screen options={commonOptions} name="Referrals" component={ReferralScreen} />
      <SettingsStack.Screen options={commonOptions} name="Tutorial" component={TutorialScreen} />
      <SettingsStack.Screen
        options={commonOptions}
        name="MobileMoney"
        component={MobileMoneyScreen}
      />
      <SettingsStack.Screen options={commonOptions} name="Name" component={NameScreen} />
      <SettingsStack.Screen options={commonOptions} name="Username" component={UsernameScreen} />
      <SettingsStack.Screen
        options={commonOptions}
        name="LocalCreatorScreen"
        component={LocalCreatorScreen}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="PaymentCompleted"
        component={PaymentCompleted}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="CreatorEarningSummary"
        component={CreatorEarningSummary}
      />
      <SettingsStack.Screen options={commonOptions} name="Earning" component={Earning} />
      <SettingsStack.Screen
        options={commonOptions}
        name="EarningDetail"
        component={EarningDetail}
      />

      <SettingsStack.Screen
        options={commonOptions}
        name="BusinessProfile"
        component={BusinessProfile}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="RequestBusinessSent"
        component={RequestBusinessSent}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="BusinessRequestAcceptAndReject"
        component={BusinessRequestAcceptAndReject}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="ScanDiscountCode"
        component={ScanDiscountCode}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="StartFreeTrial"
        component={StartFreeTrial}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="LinkedBusinesses"
        component={LinkedBusinesses}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="SearchBusiness"
        component={SearchBusiness}
      />
      <SettingsStack.Screen options={commonOptions} name="Balance" component={Balance} />
      <SettingsStack.Screen
        options={commonOptions}
        name="GiftingBalance"
        component={GiftingBalance}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="HistoryScreen"
        component={HistoryScreen}
      />
      <SettingsStack.Screen
        options={commonOptions}
        name="BalanceCalculatorScreen"
        component={BalanceCalculatorScreen}
      />
    </SettingsStack.Navigator>
  );
}
