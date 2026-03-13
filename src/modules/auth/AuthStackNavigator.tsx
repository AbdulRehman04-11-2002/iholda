import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import WelcomeScreen from './screens/WelcomeScreen';

import ConfirmOtpScreen from './screens/ConfirmOtpScreen';
import CreateUnlockPinScreen from './screens/CreateUnlockPinScreen';
import EnterOptScreen from './screens/EnterOtpScren';
import EnterReferralCodeScreen from './screens/EnterReferralCodeScreen';
import ReferralCodeSuccessfulScreen from './screens/ReferralCodeSuccessfulScreen';
import ResetPinScreen from './screens/ResetPinScreen';
import SignInScreen from './screens/SignInScreen';
import SignUpScreen from './screens/SignUpScreen';
import UserAvatarAndUsernameUpdate from './screens/UserAvatarAndUsernameUpdate';
import UserWaitListScreen from './screens/UserWaitListScreen';
import PrivacyPolicy from './screens/PrivacyPolicy';
import ContactUs from './screens/ContactUs';

export type AuthStackParamList = {
  Welcome: undefined;
  SignUp: { email?: string; isSelectScreen?: boolean; resetTimer?: () => void } | undefined;
  ConfirmOtp:
    | {
        email?: string;
        otp?: number | string;
        updatedAt?: string;
      }
    | undefined;
  UserWaitList: { accessToken?: string } | undefined;
  SignIn: { email?: string } | undefined;
  CreateUnlockPin: undefined;
  ResetPin: { email: string };
  EnterOtp:
    | {
        email: string;
        otp?: number | string;
        updatedAt?: string;
        method?: string;
      }
    | undefined;
  EnterReferralCode:
    | {
        token?: string;
        refreshToken?: string;
        user?: any;
      }
    | undefined;
  ReferralCodeSuccessful: { result: any };
  UserAvatarAndUsernameUpdate: undefined;
  PrivacyPolicy: undefined;
  ContactUs: undefined;
  ChooseAuthMethod: any;
  BasketScreen: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

export default function AuthStackNavigator() {
  return (
    <AuthStack.Navigator>
      <AuthStack.Screen options={commonOptions} name="SignUp" component={SignUpScreen} />
      <AuthStack.Screen options={commonOptions} name="ChooseAuthMethod" component={SignUpScreen} />
      <AuthStack.Screen options={commonOptions} name="PrivacyPolicy" component={PrivacyPolicy} />
      <AuthStack.Screen options={commonOptions} name="ContactUs" component={ContactUs} />
      <AuthStack.Screen options={commonOptions} name="ConfirmOtp" component={ConfirmOtpScreen} />
      <AuthStack.Screen
        options={commonOptions}
        name="UserAvatarAndUsernameUpdate"
        component={UserAvatarAndUsernameUpdate}
      />
      <AuthStack.Screen options={commonOptions} name="SignIn" component={SignInScreen} />
      <AuthStack.Screen
        options={commonOptions}
        name="CreateUnlockPin"
        component={CreateUnlockPinScreen}
      />
      <AuthStack.Screen
        options={commonOptions}
        name="EnterReferralCode"
        component={EnterReferralCodeScreen}
      />
      <AuthStack.Screen
        name="UserWaitList"
        options={commonOptions}
        component={UserWaitListScreen}
      />
      <AuthStack.Screen
        options={commonOptions}
        name="ReferralCodeSuccessful"
        component={ReferralCodeSuccessfulScreen}
      />
      <AuthStack.Screen options={commonOptions} name="EnterOtp" component={EnterOptScreen} />
      <AuthStack.Screen options={commonOptions} name="ResetPin" component={ResetPinScreen} />
    </AuthStack.Navigator>
  );
}
