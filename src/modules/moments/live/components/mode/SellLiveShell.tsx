import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import { SCREEN_WIDTH } from '@gorhom/bottom-sheet';

import { getImageLink } from '../../../helpers/imageHelpers';

type SellLiveShellProps = {
  menus: any[];
  highlightedItem: any;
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
  highlightedItem,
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
    ({
      item,
      index,
      displaying = false,
    }: {
      item: any;
      index: number;
      displaying?: boolean;
    }) => {
      const discount = item?.variants?.[0]?.discount;
      const isLiveDiscount = discount?.discountType === 'livestream-discount';
      const discountPercent = isLiveDiscount ? Number(discount?.discount ?? 0) : 0;

      return (
        <TouchableOpacity
          key={`${item?._id ?? index}`}
          onPress={() => handlePressItem(item)}
          style={{
            width: 96,
            height: 150,
            borderRadius: 8,
            borderWidth: displaying ? 4 : 1,
            borderColor: displaying ? '#00A423' : '#ffffff',
            marginBottom: displaying ? 6 : 18,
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

          {isLiveDiscount && discountPercent > 0 ? (
            <View
              style={{
                position: 'absolute',
                top: 6,
                left: 0,
                backgroundColor: '#E53935',
                paddingHorizontal: 5,
                paddingVertical: 2,
                borderTopRightRadius: 4,
                borderBottomRightRadius: 4,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>
                {discountPercent}% OFF
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>
      );
    },
    [handlePressItem]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: any; index: number }) => renderCard({ item, index }),
    [renderCard]
  );

  if (!items.length && !highlightedItem) {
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

      {highlightedItem ? (
        <View
          style={{
            width: SHELL_WIDTH,
            alignItems: 'center',
            borderTopWidth: 1,
            borderBottomWidth: 1,
            borderTopColor: '#fff',
            borderBottomColor: '#fff',
            marginBottom: 8,
            paddingTop: 8,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 10,
              fontStyle: 'italic',
              backgroundColor: '#000',
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 3,
              marginBottom: 8,
            }}
          >
            Displaying
          </Text>
          {renderCard({ item: highlightedItem, index: 0, displaying: true })}
        </View>
      ) : null}
    </View>
  );
};
