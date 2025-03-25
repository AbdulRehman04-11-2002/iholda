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
import PlasticStackNavigator from '../plastic/PlasticStackNavigator';
import PrivacyPolicy from './screens/PrivacyPolicy';
import ContactUs from './screens/ContactUs';
import WishlistScreen from '../CartActivity/screens/WishlistScreen';
import SavedScreen from '../CartActivity/screens/SavedScreen';
import PastOrderScreen from '../CartActivity/screens/PastOrderScreen';
import BuyRequestScreen from '../CartActivity/screens/BuyRequestScreen';
import GiftScreen from '../CartActivity/screens/GiftScreen';
import ProductDetailScreen from '../feed/screens/ProductDetailScreen';
import CheckoutScreen from '../CartActivity/components/CheckoutScreen';
import Join2SaveScreen from './screens/Join2SaveScreen';
import Join2SaveDetails from './screens/Join2SaveDetails';

export type AuthStackParamList = {
  Welcome: undefined;
  SignUp: undefined;
  ConfirmOtp: any;
  UserWaitList: undefined;
  SignIn: { email: string };
  CreateUnlockPin: undefined;
  ResetPin: { email: string };
  EnterOtp: { email: string; otp?: any };
  EnterReferralCode: undefined;
  ReferralCodeSuccessful: { result: any };
  UserAvatarAndUsernameUpdate: undefined;
  PlasticStack: any;
  PrivacyPolicy: undefined;
  ContactUs: undefined;
  ChooseAuthMethod: any;
  BasketScreen: undefined;
};

const AuthStack = createNativeStackNavigator<AuthStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

const commonScreenOptions: NativeStackNavigationOptions = {
  animation: 'slide_from_right',
};

export default function AuthStackNavigator() {
  return (
    <AuthStack.Navigator screenOptions={commonScreenOptions}>
      {/* <AuthStack.Screen
        options={commonOptions}
        name="Welcome"
        component={WelcomeScreen}
      /> */}
      {/* <AuthStack.Screen options={commonOptions} name="ProductDetailScreen" component={ProductDetailScreen} />
      <AuthStack.Screen options={commonOptions} name="SavedScreen" component={SavedScreen} /> 
      <AuthStack.Screen options={commonOptions} name="CheckoutScreen" component={CheckoutScreen} />
      <AuthStack.Screen options={commonOptions} name="BuyRequestScreen" component={BuyRequestScreen} />
      <AuthStack.Screen options={commonOptions} name='BasketScreen' component={BasketScreen} />
      <AuthStack.Screen options={commonOptions} name="Join2SaveDetails" component={Join2SaveDetails} />
      <AuthStack.Screen options={commonOptions} name="Join2SaveScreen" component={Join2SaveScreen} />
      <AuthStack.Screen options={commonOptions} name="GiftScreen" component={GiftScreen} /> 
      <AuthStack.Screen options={commonOptions} name="PastOrderScreen" component={PastOrderScreen} />          
      <AuthStack.Screen options={commonOptions} name="WishlistScreen" component={WishlistScreen} /> */}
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

      <AuthStack.Screen
        name="PlasticStack"
        options={commonOptions}
        component={PlasticStackNavigator}
      />
    </AuthStack.Navigator>
  );
}
