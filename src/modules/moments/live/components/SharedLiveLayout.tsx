import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, KeyboardEvent, Platform, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LiveMode } from '../domain/types';

type SharedLiveLayoutProps = {
  mode: LiveMode;
  header: React.ReactNode;
  video: React.ReactNode;
  activity: React.ReactNode;
  composer: React.ReactNode;
  modeContent?: React.ReactNode;
  modals?: React.ReactNode;
};

export const SharedLiveLayout = ({
  mode,
  header,
  video,
  activity,
  composer,
  modeContent,
  modals,
}: SharedLiveLayoutProps) => {
  const { top: safeTop, bottom: safeBottom } = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const onKeyboardShow = (event: KeyboardEvent) => {
      const nextHeight = event?.endCoordinates?.height;
      setKeyboardHeight(typeof nextHeight === 'number' ? nextHeight : 0);
    };

    const onKeyboardHide = () => {
      setKeyboardHeight(0);
    };

    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSubscription = Keyboard.addListener(showEvent, onKeyboardShow);
    const hideSubscription = Keyboard.addListener(hideEvent, onKeyboardHide);
    const frameSubscription =
      Platform.OS === 'ios'
        ? Keyboard.addListener('keyboardWillChangeFrame', onKeyboardShow)
        : null;

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
      frameSubscription?.remove();
    };
  }, []);

  const composerBottom = useMemo(() => {
    const baseBottom = Math.max(20, safeBottom + 8);
    const rawLift = keyboardHeight > 0 ? Math.max(0, keyboardHeight - safeBottom) : 0;
    const keyboardLift =
      Platform.OS === 'android' ? Math.min(rawLift, windowHeight * 0.45) : rawLift;

    return baseBottom + keyboardLift;
  }, [keyboardHeight, safeBottom, windowHeight]);

  const activityBottom = composerBottom + (keyboardHeight > 0 ? 88 : 112);
  const activityTop = safeTop + 108;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} accessibilityLabel={`live-layout-${mode}`}>
      {video}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>{header}</View>
      {modeContent ? (
        <View style={{ position: 'absolute', top: 96, right: 12, left: 12 }}>{modeContent}</View>
      ) : null}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 12,
          right: 12,
          top: activityTop,
          bottom: activityBottom,
          justifyContent: 'flex-end',
          alignItems: 'flex-start',
          overflow: 'hidden',
        }}
      >
        {activity}
      </View>
      <View
        style={{ position: 'absolute', left: 12, right: 12, bottom: composerBottom }}
        pointerEvents="box-none"
      >
        {composer}
      </View>
      <View pointerEvents="box-none">{modals}</View>
    </View>
  );
};
