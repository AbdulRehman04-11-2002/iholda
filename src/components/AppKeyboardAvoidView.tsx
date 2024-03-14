import React from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

export default function AppKeyboardAvoidView({ children }: any) {
  return Platform.OS === 'ios' ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  ) : (
    <View className="flex-1">{children}</View>
  );
}
