import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import FeedScreen from './screens/FeedScreen';

export type FeedStackParamList = {
  Feed: undefined;
  FeedDetails: undefined;
  FeedMomentsSearch: undefined;
};

const FeedStack = createNativeStackNavigator<FeedStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

function FeedStackNavigator({ navigation, route }: any) {
  return (
    <FeedStack.Navigator>
      <FeedStack.Screen name="Feed" options={commonOptions} component={FeedScreen} />
    </FeedStack.Navigator>
  );
}

export default FeedStackNavigator;
