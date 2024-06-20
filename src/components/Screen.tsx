import { View, Text, SafeAreaView, ViewStyle, StyleProp } from 'react-native';
import React from 'react';

export default function Screen({
  children,
  background = 'white',
  style = {},
}: {
  children: any;
  background?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: background }}>
      <View style={[{ flex: 1, backgroundColor: background }, style]}>{children}</View>
    </SafeAreaView>
  );
}
