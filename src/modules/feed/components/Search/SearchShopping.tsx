import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, useWindowDimensions } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import ImageViewing from 'react-native-image-viewing';
import { useCurrencyDisplay } from '../../../../hooks/useCurrencyDisplay';
import MoneyText from '../../../../components/price/MoneyText';
interface Product {
  item: any;
  onPress: () => void;
}

export const SearchShopping = ({ item, onPress }: Product) => {
  const dispatch = useDispatch();
  const { formatAmount } = useCurrencyDisplay();
  const { width: screenWidth } = useWindowDimensions();
  const [isImageViewerVisible, setIsImageViewerVisible] = useState(false);
  const variant = item?.variants?.[0] ?? null;
  const imageUri = variant?.image?.[0] ?? item?.image ?? 'https://picsum.photos/200';
  const viewerImages = useMemo(() => [{ uri: imageUri }], [imageUri]);
  const {
    isJoinToSaveDiscount,
    isProductDiscount,
    discountPercent,
    rating,
    formattedBasePrice,
    formattedDiscountedPrice,
  } = useMemo(() => {
    const discount = variant?.discount;
    const discountType = String(discount?.discountType ?? '').toLowerCase();
    const rawDiscountPercent = Number(discount?.discount ?? 0);
    const normalizedDiscountPercent = Math.min(100, Math.max(0, rawDiscountPercent));
    const normalizedPrice = Math.max(0, Number(variant?.price ?? 0));
    const hasValidDiscount = normalizedPrice > 0 && normalizedDiscountPercent > 0;
    const hasJoinToSave =
      hasValidDiscount && (discountType === 'join-2-save' || discountType === 'join2save');
    const hasProductDiscount = hasValidDiscount && discountType === 'product-discount';
    const nextDiscountedPrice = Math.max(
      0,
      normalizedPrice - (normalizedPrice * normalizedDiscountPercent) / 100
    );
    const normalizedRating = Number(variant?.averageRating ?? item?.averageRating ?? 0);

    return {
      isJoinToSaveDiscount: hasJoinToSave,
      isProductDiscount: hasProductDiscount,
      discountPercent: normalizedDiscountPercent,
      rating: Number.isFinite(normalizedRating) ? normalizedRating : 0,
      basePrice: normalizedPrice,
      discountedPrice: nextDiscountedPrice,
      formattedBasePrice: formatAmount(normalizedPrice, 'USD'),
      formattedDiscountedPrice: formatAmount(nextDiscountedPrice, 'USD'),
    };
  }, [variant, item?.averageRating, formatAmount]);

  const longestPriceLength = Math.max(
    formattedBasePrice.length,
    formattedDiscountedPrice.length
  );
  const isCompactDevice = screenWidth < 380;
  const shouldStackDiscountPrices = isProductDiscount && (isCompactDevice || longestPriceLength >= 12);
  const currentPriceFontSize = longestPriceLength >= 14 ? 12 : isCompactDevice ? 13 : 15;
  const previousPriceFontSize = longestPriceLength >= 14 ? 11 : isCompactDevice ? 12 : 13;

  // Handle adding to cart
  const handleAddToCart = useCallback(() => {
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
            image: imageUri,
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
  }, [dispatch, imageUri, item?._id, item?.name, item?.shop, variant]);

  return (
    <TouchableOpacity
      onPress={onPress}
      className="w-[49%] bg-white rounded-lg mb-4 overflow-hidden border-[0.5px] border-[#D9D9D9]"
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
          <Text className="text-xs mr-1">{rating.toFixed(1)}</Text>
          <AntDesign name="star" size={10} color="#FFD700" />
        </View>
        {/* Search Icon */}
        <TouchableOpacity
          className="absolute bottom-2 right-2 p-2 rounded-full z-30"
          onPress={event => {
            event.stopPropagation?.();
            setIsImageViewerVisible(true);
          }}
        >
          <Icon name="search-plus" size={25} color={'#000'} />
        </TouchableOpacity>

        {isJoinToSaveDiscount && (
          <View className="absolute bottom-0 left-0 right-0 bg-red-600 py-1 z-10">
            <Text className="text-white text-center text-xs font-semibold">
              Join2save {discountPercent}%
            </Text>
          </View>
        )}
      </View>

      {/* Product Details */}
      <View className="p-2">
        <Text className="text-sm font-medium text-gray-800" numberOfLines={2}>
          {item.name}
        </Text>
        <View className="flex-row items-start mt-1">
          <View className="flex-1 min-w-0 pr-2">
            {isProductDiscount ? (
              <View className={shouldStackDiscountPrices ? '' : 'flex-row items-center'}>
                <MoneyText
                  className="text-black/60 line-through"
                  numberOfLines={1}
                  formattedValue={formattedBasePrice}
                  minimumFontScale={0.8}
                  style={{
                    fontSize: previousPriceFontSize,
                    lineHeight: previousPriceFontSize + 2,
                  }}
                />
                <MoneyText
                  className="text-red-500 font-bold flex-shrink"
                  numberOfLines={1}
                  formattedValue={formattedDiscountedPrice}
                  minimumFontScale={0.72}
                  style={{
                    fontSize: currentPriceFontSize,
                    lineHeight: currentPriceFontSize + 2,
                    marginLeft: shouldStackDiscountPrices ? 0 : 4,
                    marginTop: shouldStackDiscountPrices ? 2 : 0,
                  }}
                />
              </View>
            ) : (
              <MoneyText
                className="text-red-500 font-bold flex-shrink"
                numberOfLines={1}
                formattedValue={formattedBasePrice}
                minimumFontScale={0.72}
                style={{
                  fontSize: currentPriceFontSize,
                  lineHeight: currentPriceFontSize + 2,
                }}
              />
            )}
          </View>
          <TouchableOpacity
            className="bg-[#035244] rounded-full p-[1.5px] items-center justify-center ml-1 shrink-0"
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
