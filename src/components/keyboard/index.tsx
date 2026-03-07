import React from 'react';
import type { ViewStyle, StyleProp, ViewProps } from 'react-native';
import {
  KeyboardAvoidingView as ControllerKeyboardAvoidingView,
  KeyboardAwareScrollView as ControllerKeyboardAwareScrollView,
  KeyboardStickyView as ControllerKeyboardStickyView,
  type KeyboardAvoidingViewProps as ControllerKeyboardAvoidingViewProps,
  type KeyboardAwareScrollViewProps as ControllerKeyboardAwareScrollViewProps,
  type KeyboardStickyViewProps as ControllerKeyboardStickyViewProps,
} from 'react-native-keyboard-controller';
import Screen from '../Screen';

type ScreenProps = React.ComponentProps<typeof Screen>;

type AppKeyboardAvoidViewBehavior = 'height' | 'padding' | 'position' | 'translate-with-padding';

type AppKeyboardAvoidViewProps = React.PropsWithChildren<
  Omit<ViewProps, 'style'> & {
    behavior?: AppKeyboardAvoidViewBehavior;
    contentContainerStyle?: ViewProps['style'];
    enabled?: boolean;
    keyboardVerticalOffset?: number;
    style?: StyleProp<ViewStyle>;
  }
>;

type AppKeyboardAwareScrollViewProps = React.PropsWithChildren<
  ControllerKeyboardAwareScrollViewProps
>;

type KeyboardScreenProps = React.PropsWithChildren<
  ScreenProps & {
    keyboardBehavior?: AppKeyboardAvoidViewBehavior;
    keyboardEnabled?: boolean;
    keyboardVerticalOffset?: number;
    keyboardStyle?: StyleProp<ViewStyle>;
  }
>;

type KeyboardScrollScreenProps = React.PropsWithChildren<
  ScreenProps & {
    bottomOffset?: number;
    disableScrollOnKeyboardHide?: boolean;
    extraKeyboardSpace?: number;
    keyboardShouldPersistTaps?: AppKeyboardAwareScrollViewProps['keyboardShouldPersistTaps'];
    scrollEnabled?: boolean;
    scrollViewStyle?: AppKeyboardAwareScrollViewProps['style'];
    contentContainerStyle?: AppKeyboardAwareScrollViewProps['contentContainerStyle'];
    showsVerticalScrollIndicator?: boolean;
  }
>;

type KeyboardStickyFooterProps = React.PropsWithChildren<ControllerKeyboardStickyViewProps>;

export function AppKeyboardAvoidView({
  children,
  behavior = 'padding',
  contentContainerStyle,
  enabled = true,
  style,
  ...rest
}: AppKeyboardAvoidViewProps) {
  if (behavior === 'position') {
    return (
      <ControllerKeyboardAvoidingView
        behavior="position"
        contentContainerStyle={contentContainerStyle}
        enabled={enabled}
        style={[{ flex: 1 }, style]}
        {...rest}
      >
        {children}
      </ControllerKeyboardAvoidingView>
    );
  }

  const resolvedBehavior: Exclude<AppKeyboardAvoidViewBehavior, 'position'> = behavior;

  return (
    <ControllerKeyboardAvoidingView
      behavior={resolvedBehavior}
      enabled={enabled}
      style={[{ flex: 1 }, style]}
      {...rest}
    >
      {children}
    </ControllerKeyboardAvoidingView>
  );
}

export function KeyboardAwareScrollView({
  children,
  contentContainerStyle,
  keyboardShouldPersistTaps = 'handled',
  style,
  ...rest
}: AppKeyboardAwareScrollViewProps) {
  return (
    <ControllerKeyboardAwareScrollView
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle]}
      style={[{ flex: 1 }, style]}
      {...rest}
    >
      {children}
    </ControllerKeyboardAwareScrollView>
  );
}

export function KeyboardScreen({
  children,
  keyboardBehavior = 'padding',
  keyboardEnabled = true,
  keyboardVerticalOffset = 0,
  keyboardStyle,
  ...screenProps
}: KeyboardScreenProps) {
  return (
    <Screen {...screenProps}>
      <AppKeyboardAvoidView
        behavior={keyboardBehavior}
        enabled={keyboardEnabled}
        keyboardVerticalOffset={keyboardVerticalOffset}
        style={keyboardStyle}
      >
        {children}
      </AppKeyboardAvoidView>
    </Screen>
  );
}

export function KeyboardScrollScreen({
  children,
  bottomOffset = 0,
  contentContainerStyle,
  disableScrollOnKeyboardHide = false,
  extraKeyboardSpace = 0,
  keyboardShouldPersistTaps = 'handled',
  scrollEnabled = true,
  scrollViewStyle,
  showsVerticalScrollIndicator = true,
  ...screenProps
}: KeyboardScrollScreenProps) {
  return (
    <Screen {...screenProps}>
      <KeyboardAwareScrollView
        bottomOffset={bottomOffset}
        contentContainerStyle={contentContainerStyle}
        disableScrollOnKeyboardHide={disableScrollOnKeyboardHide}
        extraKeyboardSpace={extraKeyboardSpace}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        style={scrollViewStyle}
      >
        {children}
      </KeyboardAwareScrollView>
    </Screen>
  );
}

export function KeyboardStickyFooter({
  children,
  offset,
  style,
  ...rest
}: KeyboardStickyFooterProps) {
  return (
    <ControllerKeyboardStickyView offset={offset} style={[{ width: '100%' }, style]} {...rest}>
      {children}
    </ControllerKeyboardStickyView>
  );
}
