import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';

import { getImageLink } from '../../../helpers/imageHelpers';

type SellLiveShellProps = {
  menus: any[];
  isViewer: boolean;
  inputFocused: boolean;
  onOpenFoodProduct: () => void;
  onOpenProduct: (productId: string) => void;
};

const DEFAULT_IMAGE = 'https://i.ibb.co/TRtHRG3/Untitled.png';
const SHELL_WIDTH = SCREEN_WIDTH * (1 / 3) - 20;

const getItemImage = (item: any) =>
  item?.variants?.[0]?.image?.[0] ??
  item?.image ??
  (item?.photos?.[0]?.mediaId ? getImageLink(item.photos[0].mediaId) : undefined) ??
  DEFAULT_IMAGE;

export const SellLiveShell = ({
  menus,
  isViewer,
  inputFocused,
  onOpenFoodProduct,
  onOpenProduct,
}: SellLiveShellProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const items = useMemo(() => (Array.isArray(menus) ? menus : []), [menus]);
  const shellHeight = useMemo(
    () => (isExpanded ? (inputFocused ? 430 : 340) : 0),
    [inputFocused, isExpanded]
  );

  const handleToggle = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  const handlePressItem = useCallback(
    (item: any) => {
      const itemId = item?._id ?? item?.id;
      if (!itemId) return;

      if (isViewer) {
        onOpenProduct(String(itemId));
        return;
      }

      onOpenFoodProduct();
    },
    [isViewer, onOpenFoodProduct, onOpenProduct]
  );

  const renderCard = useCallback(
    ({ item, index }: { item: any; index: number }) => (
      <TouchableOpacity
        key={`${item?._id ?? index}`}
        onPress={() => handlePressItem(item)}
        style={{
          width: 96,
          height: 150,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: '#ffffff',
          marginBottom: 18,
          overflow: 'hidden',
          backgroundColor: '#000',
        }}
      >
        <Image source={{ uri: getItemImage(item) }} style={{ width: '100%', height: '100%' }} />
        <Text
          style={{
            position: 'absolute',
            top: '50%',
            alignSelf: 'center',
            color: '#fff',
            fontSize: 14,
            fontWeight: '700',
          }}
        >
          {`00${index + 1}`}
        </Text>
      </TouchableOpacity>
    ),
    [handlePressItem]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: any; index: number }) => renderCard({ item, index }),
    [renderCard]
  );

  if (!items.length) {
    return (
      <TouchableOpacity
        onPress={() => {
          if (!isViewer) {
            onOpenFoodProduct();
          }
        }}
        style={{
          alignSelf: 'flex-end',
          backgroundColor: '#03A9F4',
          borderRadius: 999,
          borderWidth: 1,
          borderColor: '#fff',
          paddingHorizontal: 10,
          paddingVertical: 6,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 11 }}>{isViewer ? 'Items' : 'Inventory'}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={{
        alignSelf: 'flex-end',
        width: SHELL_WIDTH,
        marginTop: 28,
      }}
    >
      <TouchableOpacity onPress={handleToggle} activeOpacity={0.75}>
        <View
          style={{
            alignSelf: 'center',
            backgroundColor: '#03A9F4',
            borderRadius: 999,
            borderWidth: 1,
            borderColor: '#fff',
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 11 }}>{isViewer ? 'Items' : 'Inventory'}</Text>
        </View>
        <View style={{ alignSelf: 'center' }}>
          <Entypo name={isExpanded ? 'chevron-up' : 'chevron-down'} size={28} color="#fff" />
        </View>
      </TouchableOpacity>

      {isExpanded ? (
        <FlatList
          data={items}
          keyExtractor={(item, index) => String(item?._id ?? item?.id ?? index)}
          renderItem={renderItem}
          style={{ maxHeight: shellHeight }}
          contentContainerStyle={{ alignItems: 'center' }}
          showsVerticalScrollIndicator={false}
        />
      ) : null}
    </View>
  );
};
