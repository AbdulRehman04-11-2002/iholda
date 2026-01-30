import { View, type ViewStyle, type StyleProp } from 'react-native';
import React from 'react';

export default function Screen({
  children,
  background = 'white',
  style = {},
}: {
  children: React.ReactNode;
  background?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ flex: 1, backgroundColor: background }, style]}>{children}</View>;
}
