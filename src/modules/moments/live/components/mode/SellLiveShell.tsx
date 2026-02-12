import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

type SellLiveShellProps = {
  highlightedItem: any;
  onOpenFoodProduct: () => void;
};

export const SellLiveShell = ({ highlightedItem, onOpenFoodProduct }: SellLiveShellProps) => {
  if (!highlightedItem) {
    return (
      <TouchableOpacity
        onPress={onOpenFoodProduct}
        style={{
          alignSelf: 'flex-end',
          backgroundColor: 'rgba(0,0,0,0.35)',
          borderRadius: 12,
          paddingHorizontal: 10,
          paddingVertical: 8,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 11 }}>Manage Items</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onOpenFoodProduct}
      style={{
        alignSelf: 'flex-end',
        width: 130,
        backgroundColor: 'rgba(0,0,0,0.55)',
        borderRadius: 10,
        padding: 8,
      }}
    >
      <Text style={{ color: '#a3e635', fontSize: 10, marginBottom: 6 }}>Displaying</Text>
      <Image
        source={{ uri: highlightedItem?.variants?.[0]?.image?.[0] }}
        style={{ width: '100%', height: 90, borderRadius: 6, backgroundColor: '#111827' }}
      />
      <Text style={{ color: '#fff', marginTop: 6, fontSize: 11 }} numberOfLines={1}>
        {highlightedItem?.name || 'Product'}
      </Text>
    </TouchableOpacity>
  );
};
