import { View, Text, SafeAreaView } from 'react-native';
import React from 'react';

export default function Screen({
  children,
  background = 'white',
}: {
  children: any;
  background?: string;
}) {
  return (
    <SafeAreaView  style={{ flex: 1, backgroundColor:background }}>
      <View style={{ flex: 1, backgroundColor:background }}>{children}</View>
    </SafeAreaView>
  );
}
