import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import MomentDetailsScreen from './screens/MomentDetailsScreen';
import MomentsQRCodeScreen from './screens/MomentQRCodeScreen';
import MomentsMatchScreen from './screens/MomentsMatchScreen';
import MomentsMoodScreen from './screens/MomentsMoodScreen';
import MomentsQrScanScreen from './screens/MomentsQrScanScreen';
import MomentsQuizScreen from './screens/MomentsQuizScreen';
import MomentsSelfieScreen from './screens/MomentsSelfieScreen';
import MomentsUploadScreen from './screens/MomentsUploadScreen';
import PostCameraScreen from './screens/PostCameraScreen';
import PostPreviewScreen from './screens/PostPreviewScreen';
import { MatchedUserType, MomentsMoodParams, PostScreenParams } from '../../types/MomentsTypes';
import GoLive from './screens/GoLive';
import LiveScreen from './screens/LiveScreen';
import GoliveCameraStart from './screens/GoliveCameraStart';
import GoLiveCover from './screens/GoLiveCover';
import LinkStore from './screens/LinkStore';
import SelectItems from './screens/SelectItems';
import GoLiveCountDown from './screens/GoLiveCountDown';
import Sales from './screens/Sales';
import OrderDetails from './screens/OrderDetails';
import DeliveryTo from './screens/DeliveryTo';
import DeliveryAddress from './screens/DeliveryAddress';
import PaymentMethod from './screens/PaymentMethod';
import SellLiveScreen from './screens/SellLiveScreen';

export type MomentsStackParamList = {
  PostCamera: undefined;
  PostPreview: undefined | PostScreenParams;
  MomentsMood: undefined | MomentsMoodParams;
  MomentsQuiz: undefined | MatchedUserType;
  MomentsMatch: undefined | MatchedUserType;
  MomentsQrScan: undefined;
  MomentsQrCode: undefined;
  MomentsSelfie: undefined | MatchedUserType;
  MomentsUpload: undefined | MatchedUserType;
  MomentDetails: undefined;
  GoLive: any;
  LiveScreen: undefined;
  GoliveCameraStart: any;
  GoLiveCover: any;
  LinkStore: any;
  SelectItems: any;
  GoLiveCountDown: any;
  Sales: any;
  OrderDetails: any;
  DeliveryTo: any;
  DeliveryAddress: any;
  PaymentMethod: any;
  SellLiveScreen: any;
};

const MomentsStack = createNativeStackNavigator<MomentsStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
  gestureEnabled: false,
};

const commonScreenOptions: NativeStackNavigationOptions = {
  animation: 'simple_push',
};

export default function MomentsStackNavigator() {
  return (
    <MomentsStack.Navigator screenOptions={commonScreenOptions}>
      <MomentsStack.Screen
        name="MomentsQrScan"
        options={commonOptions}
        component={MomentsQrScanScreen}
      />
      {/* <MomentsStack.Screen
        name="MomentsQrCode"
        options={commonOptions}
        component={MomentsQRCodeScreen}
      /> */}
      <MomentsStack.Screen
        name="MomentsMatch"
        options={commonOptions}
        component={MomentsMatchScreen}
      />
      <MomentsStack.Screen
        name="MomentsSelfie"
        options={commonOptions}
        component={MomentsSelfieScreen}
      />
      <MomentsStack.Screen
        name="MomentsMood"
        options={commonOptions}
        component={MomentsMoodScreen}
      />
      <MomentsStack.Screen
        name="MomentsUpload"
        options={commonOptions}
        component={MomentsUploadScreen}
      />
      <MomentsStack.Screen
        name="MomentDetails"
        options={commonOptions}
        component={MomentDetailsScreen}
      />
      <MomentsStack.Screen name="PostCamera" options={commonOptions} component={PostCameraScreen} />
      <MomentsStack.Screen
        name="PostPreview"
        options={commonOptions}
        component={PostPreviewScreen}
      />
      <MomentsStack.Screen
        name="MomentsQuiz"
        options={commonOptions}
        component={MomentsQuizScreen}
      />
      <MomentsStack.Screen name="GoLive" options={commonOptions} component={GoLive} />
      <MomentsStack.Screen name="LiveScreen" options={commonOptions} component={LiveScreen} />
      <MomentsStack.Screen
        name="SellLiveScreen"
        options={commonOptions}
        component={SellLiveScreen}
      />
      <MomentsStack.Screen
        name="GoliveCameraStart"
        options={commonOptions}
        component={GoliveCameraStart}
      />
      <MomentsStack.Screen name="GoLiveCover" options={commonOptions} component={GoLiveCover} />
      <MomentsStack.Screen name="LinkStore" options={commonOptions} component={LinkStore} />
      <MomentsStack.Screen name="SelectItems" options={commonOptions} component={SelectItems} />
      <MomentsStack.Screen
        name="GoLiveCountDown"
        options={commonOptions}
        component={GoLiveCountDown}
      />
      <MomentsStack.Screen name="Sales" options={commonOptions} component={Sales} />
      <MomentsStack.Screen name="OrderDetails" options={commonOptions} component={OrderDetails} />
      <MomentsStack.Screen name="DeliveryTo" options={commonOptions} component={DeliveryTo} />
      <MomentsStack.Screen
        name="DeliveryAddress"
        options={commonOptions}
        component={DeliveryAddress}
      />
      <MomentsStack.Screen name="PaymentMethod" options={commonOptions} component={PaymentMethod} />
    </MomentsStack.Navigator>
  );
}
