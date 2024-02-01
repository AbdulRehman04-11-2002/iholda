import React from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

export default function PrivacyPolicy() {
  return (
    <View className="bg-blue flex-1">
      <WebView  source={{ uri: 'https://www.iholda.com/privacy-policy' }} />
    </View>
  );
}
