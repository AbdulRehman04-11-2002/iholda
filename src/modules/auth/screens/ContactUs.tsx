import React from 'react';
import {ActivityIndicator, View} from 'react-native';
import {WebView} from 'react-native-webview';
import colors from '../../../theme/colors';

export default function ContactUs() {
  const IndicatorLoadingView = () => {
    return (
      <View className="bg-blue flex-1 items-center justify-center absolute w-full h-full">
        <ActivityIndicator color={colors.saffron} size="large" />
      </View>
    );
  };
  return (
    <View className="bg-blue flex-1">
      <WebView
        renderLoading={IndicatorLoadingView}
        startInLoadingState={true}
        source={{uri: 'https://www.iholda.com/contact'}}
      />
    </View>
  );
}
