import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Crown from '../../../../../assets/svg/crown.svg';
import PlusSvg from '../../../../../assets/svg/WhiteBgPlus.svg';
import Union from '../../../../../assets/svg/Union.svg';
import CartBagIcon from '../../../../components/CartBagIcon';
import Icons from '../../../../components/Icons';
import type { RootState } from '../../../../store/store';

import { LiveMode } from '../domain/types';

type LiveHeaderProps = {
  mode: LiveMode;
  host: any | null;
  users?: any[];
  cohosts?: any[];
  viewerCount: number;
  likeCount: number;
  isViewer: boolean;
  followed: boolean;
  channelName?: string | null;
  liveSellerId?: string | null;
  onFollow: () => void;
  onClose: () => void;
};

export const LiveHeader = ({
  mode,
  host,
  users = [],
  cohosts = [],
  viewerCount,
  likeCount,
  isViewer,
  followed,
  channelName,
  liveSellerId,
  onFollow,
  onClose,
}: LiveHeaderProps) => {
  const { top } = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const liveCartCount = useSelector((state: RootState) => state.shoppingSlice.live.totalQuantity);
  const participants = [...(users || []), ...(cohosts || [])].slice(0, 2);
  const showSellLiveCart = mode === 'sell' && isViewer;

  return (
    <View
      style={{
        paddingTop: top + 8,
        paddingHorizontal: 20,
        paddingBottom: 8,
        backgroundColor: 'transparent',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, marginRight: 8 }}>
          <View
            style={{
              minWidth: 120,
              height: 36,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#FFFFFF',
              borderRadius: 29,
              paddingHorizontal: 6,
              backgroundColor: '#000000',
              flexShrink: 1,
            }}
          >
            <View>
              <Image
                source={host?.photo ? { uri: host.photo } : undefined}
                style={{ width: 29, height: 29, borderRadius: 14.5, backgroundColor: '#3f3f46' }}
              />
              {isViewer && !followed ? (
                <View style={{ position: 'absolute', bottom: -8, left: '30%' }}>
                  <PlusSvg />
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 6, flex: 1 }}>
              <View style={{ marginRight: 4 }}>
                <Crown />
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 10 }} numberOfLines={1}>
                {host?.userName || host?.name || (mode === 'sell' ? 'Sell Live' : 'Live')}
              </Text>
            </View>

            {isViewer && !followed ? (
              <TouchableOpacity
                onPress={onFollow}
                style={{
                  backgroundColor: '#52C3FF',
                  borderRadius: 24,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  marginLeft: 6,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 8, fontWeight: '500' }}>Follow</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {showSellLiveCart ? (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('CheckoutScreen', {
                  checkoutSource: 'sellLive',
                  channelName: channelName ?? null,
                  liveSellerId: liveSellerId ?? null,
                })
              }
              style={{ marginLeft: 6 }}
            >
              <CartBagIcon count={liveCartCount} textColor={'green'} size={34} textOffsetY={3} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {participants.map((item: any, index: number) => {
              const photoUri = item?.user?.photo || item?.photo;
              return (
                <Image
                  key={item?._id || item?.user?._id || `${index}`}
                  source={photoUri ? { uri: photoUri } : undefined}
                  style={{
                    width: 25,
                    height: 25,
                    borderRadius: 12.5,
                    backgroundColor: '#3f3f46',
                    marginLeft: index > 0 ? 4 : 0,
                  }}
                />
              );
            })}
          </View>

          <TouchableOpacity
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,255,255,0.23)',
              marginLeft: 8,
            }}
          >
            <Text style={{ color: '#FFFFFF' }}>{viewerCount || 0}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} style={{ marginLeft: 8 }}>
            <Icons.CrossIcon color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingLeft: 8 }}>
        <Union />
        <Text style={{ color: '#FFFFFF', marginLeft: 4, fontSize: 13, fontWeight: '500' }}>
          {likeCount || 0}
        </Text>
      </View>
    </View>
  );
};
