import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import MomentDetailsScreen from './screens/MomentDetailsScreen';
import MomentsQRCodeScreen from './screens/MomentQRCodeScreen';
import MomentsMatchScreen from './screens/MomentsMatchScreen';
import MomentsQrScanScreen from './screens/MomentsQrScanScreen';
import MomentsSelfieScreen from './screens/MomentsSelfieScreen';
import MomentsUploadScreen from './screens/MomentsUploadScreen';
import PostCameraScreen from './screens/PostCameraScreen';
import PostPreviewScreen from './screens/PostPreviewScreen';
import { MatchedUserType, PostScreenParams } from '../../types/MomentsTypes';
import GoLive from './screens/GoLive';
import GoliveCameraStart from './screens/GoliveCameraStart';
import GoLiveCover from './screens/GoLiveCover';
import LinkStore from './screens/LinkStore';
import SelectItems from './screens/SelectItems';
import GoLiveCountDown from './screens/GoLiveCountDown';
import Sales from './screens/Sales';
import OrderDetails from './screens/OrderDetails';
import GiftOrderDetails from './screens/GiftOrderDetails';
import GiftOrderDeliveryAddress from './screens/GiftOrderDeliveryAddress';
import GiftOrderPickupLocation from './screens/GiftOrderPickupLocation';
import UnifiedLiveScreen from './live/screens/UnifiedLiveScreen';
import { UnifiedLiveParams } from './live/domain/types';

export type MomentsStackParamList = {
  PostCamera: undefined;
  PostPreview: undefined | PostScreenParams;
  MomentsMatch: undefined | MatchedUserType;
  MomentsQrScan: undefined;
  MomentsQrCode: undefined;
  MomentsSelfie: undefined | MatchedUserType;
  MomentsUpload: undefined | MatchedUserType;
  MomentDetails: undefined;
  GoLive: any;
  UnifiedLiveScreen: UnifiedLiveParams;
  GoliveCameraStart: any;
  GoLiveCover: any;
  LinkStore: any;
  SelectItems: any;
  GoLiveCountDown: any;
  Sales: any;
  OrderDetails: any;
  GiftOrderDetails: any;
  GiftOrderDeliveryAddress: any;
  GiftOrderPickupLocation: any;
};

const MomentsStack = createNativeStackNavigator<MomentsStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
  gestureEnabled: false,
};

export default function MomentsStackNavigator() {
  return (
    <MomentsStack.Navigator>
      <MomentsStack.Screen
        name="MomentsQrScan"
        options={commonOptions}
        component={MomentsQrScanScreen}
      />
      <MomentsStack.Screen
        name="MomentsQrCode"
        options={commonOptions}
        component={MomentsQRCodeScreen}
      />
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
      <MomentsStack.Screen name="GoLive" options={commonOptions} component={GoLive} />
      <MomentsStack.Screen
        name="UnifiedLiveScreen"
        options={commonOptions}
        component={UnifiedLiveScreen}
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
      <MomentsStack.Screen
        name="GiftOrderDetails"
        options={commonOptions}
        component={GiftOrderDetails}
      />
      <MomentsStack.Screen
        name="GiftOrderDeliveryAddress"
        options={commonOptions}
        component={GiftOrderDeliveryAddress}
      />
      <MomentsStack.Screen
        name="GiftOrderPickupLocation"
        options={commonOptions}
        component={GiftOrderPickupLocation}
      />
    </MomentsStack.Navigator>
  );
}
