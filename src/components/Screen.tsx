import React from 'react';
import { Platform, StatusBar, View, type ViewStyle, type StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();

  const paddingTop = topInset === 'safe' ? insets.top : 0;
  const paddingBottom = bottomInset === 'safe' ? insets.bottom : 0;

  const resolvedStatusBarBackgroundColor =
    statusBarBackgroundColor ?? (topInset === 'none' ? 'transparent' : background);

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: background,
          paddingTop,
          paddingBottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        style,
      ]}
    >
      <StatusBar
        barStyle={statusBarStyle}
        translucent
        animated
        backgroundColor={resolvedStatusBarBackgroundColor}
      />
      {children}
    </View>
  );
}
