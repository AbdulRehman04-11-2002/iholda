import { Platform, StatusBar, View, type ViewStyle, type StyleProp } from 'react-native';
import React from 'react';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

type InsetMode = 'safe' | 'none';

export default function Screen({
  children,
  background = 'white',
  style = {},
  topInset = 'safe',
  bottomInset = 'none',
  statusBarStyle = 'dark-content',
  statusBarBackgroundColor,
}: {
  children: React.ReactNode;
  background?: string;
  style?: StyleProp<ViewStyle>;
  topInset?: InsetMode;
  bottomInset?: InsetMode;
  statusBarStyle?: 'dark-content' | 'light-content';
  statusBarBackgroundColor?: string;
}) {
  const edges: Edge[] = ['left', 'right'];

  if (topInset === 'safe') {
    edges.unshift('top');
  }
  if (bottomInset === 'safe') {
    edges.push('bottom');
  }

  const resolvedStatusBarBackgroundColor =
    statusBarBackgroundColor ?? (topInset === 'none' ? 'transparent' : background);

  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      <StatusBar
        barStyle={statusBarStyle}
        backgroundColor={resolvedStatusBarBackgroundColor}
        translucent={Platform.OS === 'android' ? topInset === 'none' : undefined}
      />
      <SafeAreaView style={[{ flex: 1, backgroundColor: background }, style]} edges={edges}>
        {children}
      </SafeAreaView>
    </View>
  );
}
