import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

import { LiveMode } from '../domain/types';

type LiveHeaderProps = {
  mode: LiveMode;
  host: any | null;
  viewerCount: number;
  likeCount: number;
  isViewer: boolean;
  followed: boolean;
  onFollow: () => void;
  onClose: () => void;
};

export const LiveHeader = ({
  mode,
  host,
  viewerCount,
  likeCount,
  isViewer,
  followed,
  onFollow,
  onClose,
}: LiveHeaderProps) => {
  return (
    <View
      style={{
        paddingTop: 44,
        paddingHorizontal: 12,
        paddingBottom: 10,
        backgroundColor: 'rgba(0,0,0,0.25)',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Image
            source={host?.photo ? { uri: host?.photo } : undefined}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#3f3f46' }}
          />
          <View style={{ marginLeft: 8, flex: 1 }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }} numberOfLines={1}>
              {host?.userName || host?.name || (mode === 'sell' ? 'Sell Live' : 'Live')}
            </Text>
            <Text style={{ color: '#d4d4d8', fontSize: 11 }}>
              {viewerCount} viewers · {likeCount} likes
            </Text>
          </View>
          {isViewer && !followed ? (
            <TouchableOpacity
              onPress={onFollow}
              style={{ backgroundColor: '#52C3FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}
            >
              <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Follow</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={onClose}
          style={{ marginLeft: 10, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.15)' }}
        >
          <Text style={{ color: '#fff', fontWeight: '700' }}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
