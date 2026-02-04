import * as React from 'react';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';

import LeaderBoardScreen from './screen/LeaderBoardScreen';

type LeaderBoardStackParamList = {
  LeaderBoard: undefined;
};

const LeaderBoardStack = createNativeStackNavigator<LeaderBoardStackParamList>();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

export default function LeaderBoardStackNavigator() {
  return (
    <LeaderBoardStack.Navigator>
      <LeaderBoardStack.Screen
        name="LeaderBoard"
        options={commonOptions}
        component={LeaderBoardScreen}
      />
    </LeaderBoardStack.Navigator>
  );
}
