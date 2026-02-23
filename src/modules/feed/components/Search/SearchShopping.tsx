import React, { useMemo, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../../store/shopping/shoppingslice'; // Adjust path if needed
import { toast } from 'sonner-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import ImageViewing from 'react-native-image-viewing';
import { useCurrencyDisplay } from '../../../../hooks/useCurrencyDisplay';
interface Product {
  item: any;
  onPress: () => void;
}

export const SearchShopping = ({ item, onPress }: Product) => {
  const dispatch = useDispatch();
  const { formatAmount } = useCurrencyDisplay();
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const imageUri =
    item?.variants?.[0]?.image?.[0] ?? item?.image ?? 'https://picsum.photos/200';
  const viewerImages = useMemo(() => [{ uri: imageUri }], [imageUri]);

  // Handle adding to cart
  const handleAddToCart = () => {
    // Get the first variant or use a default if none exists
    const variant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
    console.log(variant?.image?.[0], 'variant');
    if (variant) {
      if (typeof variant.stock === 'number' && variant.stock <= 0) {
        toast.error('Out of stock', { description: 'This item is currently unavailable' });
        return;
      }

      dispatch(
        addToCart({
          product: {
            _id: item._id,
            name: item.name || 'Product',
            image: variant.image[0],
            shopId: item.shop,
          },
          variant: {
            _id: variant._id,
            price: variant.price,
            size: variant.size,
            color: variant.color,
            stock: variant.stock,
          },
          quantity: 1,
        })
      );

      toast.success('Item added to cart');
    } else {
      toast.error('Cannot add to cart', { description: 'Product variant not available' });
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      className="w-[49%] bg-white rounded-lg mb-4 overflow-hidden"
    >
      <View className="relative">
        <Image
          source={{
            uri: imageUri,
          }}
          className="w-full h-64 rounded-t-lg"
        />
        {/* Rating Badge */}
        <View className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded-full flex-row items-center">
          <Text className="text-xs mr-1">4.0</Text>
          <AntDesign name="star" size={10} color="#FFD700" />
        </View>
        {/* Search Icon */}
        <TouchableOpacity
          className="absolute bottom-2 right-2 p-2 rounded-full"
          onPress={event => {
            event.stopPropagation?.();
            setIsImageViewerVisible(true);
          }}
        >
          <Icon name="search-plus" size={25} color={'#000'} />
        </TouchableOpacity>
      </View>

      {/* Product Details */}
      <View className="p-2">
        <Text className="text-sm font-medium text-gray-800" numberOfLines={2}>
          {item.name}
        </Text>
        <View className="flex-row justify-between items-center">
          <Text className="text-red-500 font-bold">
            {formatAmount(item?.variants?.[0]?.price ?? 0, 'USD')}
          </Text>
          <TouchableOpacity
            className="bg-[#035244] rounded-full p-[1.5px] items-center justify-center"
            onPress={handleAddToCart}
          >
            <EntypoIcon name="plus" size={20} color="#FFD000" />
          </TouchableOpacity>
        </View>
      </View>
      <ImageViewing
        images={viewerImages}
        imageIndex={0}
        visible={isImageViewerVisible}
        onRequestClose={() => setIsImageViewerVisible(false)}
      />
    </TouchableOpacity>
  );
};
