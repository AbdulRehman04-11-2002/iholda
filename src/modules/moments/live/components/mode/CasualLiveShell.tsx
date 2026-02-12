import React from 'react';
import { Text, View } from 'react-native';

type CasualLiveShellProps = {
  cohostCount: number;
};

export const CasualLiveShell = ({ cohostCount }: CasualLiveShellProps) => {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(0,0,0,0.35)',
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 5,
      }}
    >
      <Text style={{ color: '#fff', fontSize: 11 }}>Cohosts: {cohostCount}</Text>
    </View>
  );
};
