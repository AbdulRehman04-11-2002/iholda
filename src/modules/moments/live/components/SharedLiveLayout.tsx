import React from 'react';
import { View } from 'react-native';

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
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} accessibilityLabel={`live-layout-${mode}`}>
      {video}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>{header}</View>
      {modeContent ? (
        <View style={{ position: 'absolute', top: 96, right: 12, left: 12 }}>{modeContent}</View>
      ) : null}
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 88 }}>{activity}</View>
      <View style={{ position: 'absolute', left: 12, right: 12, bottom: 20 }}>{composer}</View>
      {modals}
    </View>
  );
};
