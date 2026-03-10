import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Pressable,
  useWindowDimensions,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Modal from 'react-native-modal';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { addToCart } from '../../../../store/shopping/shoppingslice';
import { setDirectPurchase } from '../../../../store/shopping/checkoutslice';
import { toast } from 'sonner-native';
import { useCurrencyDisplay } from '../../../../hooks/useCurrencyDisplay';
import MoneyText from '../../../../components/price/MoneyText';
import CartBagIcon from '../../../../components/CartBagIcon';
import Favourite from '../../../../../assets/svg/Favourite';
import { useProductDetailQuery } from '../../../../services/products/products.query';
import {
  useAddToWishListMutation,
  useRemoveFromWishListMutation,
} from '../../../../services/products/products.mutation';
import { productsKeys } from '../../../../services/products/products.keys';
import { profileKeys } from '../../../../services/profile/profile.keys';
import { getApiErrorMessage } from '../../../../services/client/error';

type ProductVariant = {
  _id: string;
  color?: string | null;
  size?: string | number | null;
  price?: number;
  stock?: number;
  image?: string[];
  averageRating?: number | null;
  discount?: {
    discount?: number;
    discountType?: string;
  };
};

interface Product {
  item: any;
  onPress: () => void;
}

const getMeasurementLabel = (size?: string | number | null) => {
  const normalizedSize = String(size ?? '').trim();
  return normalizedSize.length > 0 ? normalizedSize : 'N/L';
};

const clampQuantity = (quantity: number, maxQuantity?: number) => {
  if (typeof maxQuantity === 'number' && maxQuantity <= 0) return 0;
  if (typeof maxQuantity === 'number') return Math.min(Math.max(quantity, 1), maxQuantity);
  return Math.max(quantity, 1);
};

const getVariantImage = (variant: ProductVariant | null | undefined, fallbackImage: string) => {
  return variant?.image?.[0] ?? fallbackImage;
};

export const SearchShopping = ({ item, onPress }: Product) => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const { top, bottom } = useSafeAreaInsets();
  const { formatAmount } = useCurrencyDisplay();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const variants = useMemo<ProductVariant[]>(
    () => (Array.isArray(item?.variants) ? item.variants.filter(Boolean) : []),
    [item?.variants]
  );
  const variant = variants[0] ?? null;
  const fallbackImageUri = item?.image ?? 'https://picsum.photos/200';
  const imageUri = getVariantImage(variant, fallbackImageUri);
  const [isQuickViewVisible, setIsQuickViewVisible] = useState(false);
  const [isWishlist, setIsWishlist] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(variant?._id ?? null);
  const [selectedQuantity, setSelectedQuantity] = useState(() => clampQuantity(1, variant?.stock));
  const addToWishlistMutation = useAddToWishListMutation();
  const removeFromWishlistMutation = useRemoveFromWishListMutation();
  const { data: productDetailData, refetch: refetchProductDetail } = useProductDetailQuery({
    productId: item?._id,
    enabled: isQuickViewVisible && !!item?._id,
    gcTime: 0,
  });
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

  const selectedVariant = useMemo(
    () => variants.find(currentVariant => currentVariant._id === selectedVariantId) ?? variant,
    [selectedVariantId, variant, variants]
  );
  const selectedVariantWishlistItem = useMemo(() => {
    return productDetailData?.wishlist?.find(
      (wishlistItem: any) => wishlistItem?.product === selectedVariant?._id
    );
  }, [productDetailData?.wishlist, selectedVariant?._id]);

  const selectedVariantImageUri = getVariantImage(selectedVariant, imageUri);
  const selectedVariantPricing = useMemo(() => {
    const activeVariant = selectedVariant ?? variant;
    const discount = activeVariant?.discount;
    const discountType = String(discount?.discountType ?? '').toLowerCase();
    const discountPercentValue = Math.min(100, Math.max(0, Number(discount?.discount ?? 0)));
    const baseAmount = Math.max(0, Number(activeVariant?.price ?? 0));
    const hasProductLevelDiscount = baseAmount > 0 && discountPercentValue > 0;
    const discountedAmount = Math.max(0, baseAmount - (baseAmount * discountPercentValue) / 100);

    return {
      baseAmount,
      effectiveAmount:
        hasProductLevelDiscount &&
        (discountType === 'product-discount' || discountType === 'livestream-discount')
          ? discountedAmount
          : baseAmount,
      hasProductDiscount:
        hasProductLevelDiscount &&
        (discountType === 'product-discount' || discountType === 'livestream-discount'),
      formattedBaseAmount: formatAmount(baseAmount, 'USD'),
      formattedEffectiveAmount: formatAmount(
        hasProductLevelDiscount &&
          (discountType === 'product-discount' || discountType === 'livestream-discount')
          ? discountedAmount
          : baseAmount,
        'USD'
      ),
    };
  }, [formatAmount, selectedVariant, variant]);

  const variantsByColor = useMemo(() => {
    return variants.reduce((accumulator: Record<string, ProductVariant[]>, currentVariant) => {
      const colorKey = String(currentVariant.color ?? '').trim();
      if (!colorKey) return accumulator;

      if (!accumulator[colorKey]) {
        accumulator[colorKey] = [];
      }

      accumulator[colorKey].push(currentVariant);
      return accumulator;
    }, {});
  }, [variants]);

  const availableColors = useMemo(() => Object.keys(variantsByColor), [variantsByColor]);
  const selectedSizeLabel = getMeasurementLabel(selectedVariant?.size);
  const availableSizes = useMemo(() => {
    const scopedVariants = selectedVariant?.color
      ? variantsByColor[String(selectedVariant.color)] ?? []
      : variants;

    return Array.from(
      new Set(scopedVariants.map(currentVariant => getMeasurementLabel(currentVariant.size)))
    );
  }, [selectedVariant?.color, variants, variantsByColor]);

  const quickViewImages = useMemo(() => {
    const selectedImages =
      Array.isArray(selectedVariant?.image) && selectedVariant.image.length > 0
        ? selectedVariant.image
        : Array.isArray(variant?.image) && variant.image.length > 0
        ? variant.image
        : [selectedVariantImageUri];

    return selectedImages.map(uri => ({ uri }));
  }, [selectedVariant?.image, selectedVariantImageUri, variant?.image]);

  const longestPriceLength = Math.max(formattedBasePrice.length, formattedDiscountedPrice.length);
  const isCompactDevice = screenWidth < 380;
  const shouldStackDiscountPrices =
    isProductDiscount && (isCompactDevice || longestPriceLength >= 12);
  const currentPriceFontSize = longestPriceLength >= 14 ? 12 : isCompactDevice ? 13 : 15;
  const previousPriceFontSize = longestPriceLength >= 14 ? 11 : isCompactDevice ? 12 : 13;
  const quickViewWidth = Math.min(screenWidth - 48, 356);
  const quickViewImageWidth = quickViewWidth - 28;
  const quickViewImageHeight = Math.min(screenHeight * 0.3, quickViewImageWidth * 0.82);
  const isSelectedVariantOutOfStock =
    typeof selectedVariant?.stock === 'number' ? selectedVariant.stock <= 0 : false;

  const invalidateWishlistRelatedQueries = useCallback(async () => {
    const currentProductId = productDetailData?.product?._id ?? item?._id;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: productsKeys.wishlist() }),
      queryClient.invalidateQueries({ queryKey: profileKeys.all() }),
      currentProductId
        ? queryClient.invalidateQueries({ queryKey: productsKeys.detail(currentProductId) })
        : queryClient.invalidateQueries({
            predicate: query =>
              Array.isArray(query.queryKey) &&
              query.queryKey[0] === productsKeys.all()[0] &&
              query.queryKey[1] === 'detail',
          }),
    ]);
  }, [item?._id, productDetailData?.product?._id, queryClient]);

  useEffect(() => {
    setSelectedVariantId(variant?._id ?? null);
    setSelectedQuantity(clampQuantity(1, variant?.stock));
    setIsQuickViewVisible(false);
  }, [item?._id, variant?._id, variant?.stock]);

  useEffect(() => {
    setIsWishlist(Boolean(selectedVariantWishlistItem));
  }, [selectedVariantWishlistItem]);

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
            price: variant.price ?? 0,
            size: getMeasurementLabel(variant.size),
            color: variant.color ?? '',
            stock: variant.stock ?? 0,
          },
          quantity: 1,
        })
      );

      toast.success('Item added to cart');
    } else {
      toast.error('Cannot add to cart', { description: 'Product variant not available' });
    }
  }, [dispatch, imageUri, item?._id, item?.name, item?.shop, variant]);

  const openQuickView = useCallback(
    (event?: { stopPropagation?: () => void }) => {
      event?.stopPropagation?.();
      setSelectedVariantId(variant?._id ?? null);
      setSelectedQuantity(clampQuantity(1, variant?.stock));
      setIsQuickViewVisible(true);
      if (item?._id) {
        void refetchProductDetail();
      }
    },
    [item?._id, refetchProductDetail, variant?._id, variant?.stock]
  );

  const closeQuickView = useCallback(() => {
    setIsQuickViewVisible(false);
  }, []);

  const selectVariant = useCallback((nextVariant: ProductVariant | undefined) => {
    if (!nextVariant?._id) return;

    setSelectedVariantId(nextVariant._id);
    setSelectedQuantity(currentQuantity =>
      clampQuantity(Math.max(currentQuantity, 1), nextVariant.stock)
    );
  }, []);

  const handleColorSelect = useCallback(
    (colorName: string) => {
      const matchingVariants = variantsByColor[colorName] ?? [];
      const matchingSizeVariant =
        matchingVariants.find(
          currentVariant => getMeasurementLabel(currentVariant.size) === selectedSizeLabel
        ) ?? matchingVariants[0];

      selectVariant(matchingSizeVariant);
    },
    [selectVariant, selectedSizeLabel, variantsByColor]
  );

  const handleSizeSelect = useCallback(
    (sizeLabel: string) => {
      const matchingVariant = variants.find(currentVariant => {
        const sizeMatches = getMeasurementLabel(currentVariant.size) === sizeLabel;
        const colorMatches = selectedVariant?.color
          ? currentVariant.color === selectedVariant.color
          : true;
        return sizeMatches && colorMatches;
      });

      selectVariant(
        matchingVariant ??
          variants.find(currentVariant => getMeasurementLabel(currentVariant.size) === sizeLabel)
      );
    },
    [selectVariant, selectedVariant?.color, variants]
  );

  const handleDecreaseQuantity = useCallback(() => {
    setSelectedQuantity(currentQuantity => {
      if (currentQuantity <= 1) {
        return isSelectedVariantOutOfStock ? 0 : 1;
      }

      return currentQuantity - 1;
    });
  }, [isSelectedVariantOutOfStock]);

  const handleIncreaseQuantity = useCallback(() => {
    if (typeof selectedVariant?.stock === 'number' && selectedVariant.stock <= 0) {
      return;
    }

    setSelectedQuantity(currentQuantity =>
      clampQuantity(currentQuantity + 1, selectedVariant?.stock)
    );
  }, [selectedVariant?.stock]);

  const handleQuickAddToCart = useCallback(() => {
    if (!selectedVariant) {
      toast.error('Cannot add to cart', { description: 'Product variant not available' });
      return;
    }

    if (typeof selectedVariant.stock === 'number' && selectedVariant.stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    dispatch(
      addToCart({
        product: {
          _id: item._id,
          name: item.name || 'Product',
          image: selectedVariantImageUri,
          shopId: item.shop,
        },
        variant: {
          _id: selectedVariant._id,
          price: selectedVariantPricing.effectiveAmount,
          size: getMeasurementLabel(selectedVariant.size),
          color: selectedVariant.color ?? '',
          stock: selectedVariant.stock ?? 0,
          image: selectedVariant.image,
        },
        quantity: Math.max(1, selectedQuantity),
      })
    );

    toast.success('Item added to cart');
    closeQuickView();
  }, [
    closeQuickView,
    dispatch,
    item._id,
    item.name,
    item.shop,
    selectedQuantity,
    selectedVariant,
    selectedVariantImageUri,
    selectedVariantPricing.effectiveAmount,
  ]);

  const handleOrderNow = useCallback(() => {
    if (!selectedVariant) {
      toast.error('Cannot order this item', { description: 'Product variant not available' });
      return;
    }

    if (typeof selectedVariant.stock === 'number' && selectedVariant.stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    dispatch(
      setDirectPurchase({
        _id: item._id,
        name: item.name || 'Product',
        image: selectedVariantImageUri,
        price: selectedVariantPricing.effectiveAmount,
        stock: selectedVariant.stock,
        quantity: Math.max(1, selectedQuantity),
        selected: true,
        shopId: item.shop,
        size: getMeasurementLabel(selectedVariant.size),
        color: selectedVariant.color ?? '',
        variantId: selectedVariant._id,
        inStock: true,
      })
    );

    closeQuickView();
    navigation.navigate('CheckoutScreen');
  }, [
    closeQuickView,
    dispatch,
    item._id,
    item.name,
    item.shop,
    navigation,
    selectedQuantity,
    selectedVariant,
    selectedVariantImageUri,
    selectedVariantPricing.effectiveAmount,
  ]);

  const openCart = useCallback(() => {
    closeQuickView();
    navigation.navigate('ShopActivity');
  }, [closeQuickView, navigation]);

  const handleOpenProduct = useCallback(() => {
    closeQuickView();
    onPress();
  }, [closeQuickView, onPress]);

  const handleWishlist = useCallback(async () => {
    if (!selectedVariant?._id) {
      toast.error('Please select a variant', {
        description: 'You need to select color and size before adding to wishlist',
      });
      return;
    }
    if (addToWishlistMutation.isPending || removeFromWishlistMutation.isPending) {
      return;
    }

    try {
      if (selectedVariantWishlistItem?._id) {
        const response = await removeFromWishlistMutation.mutateAsync(selectedVariantWishlistItem._id);
        if (response?.status) {
          setIsWishlist(false);
          await invalidateWishlistRelatedQueries();
          await refetchProductDetail();
          toast.success('Product removed from wishlist');
          return;
        }
        toast.error(
          typeof response?.msg === 'string' && response.msg.trim().length
            ? response.msg
            : 'Failed to remove from wishlist'
        );
        return;
      }

      const response = await addToWishlistMutation.mutateAsync(selectedVariant._id);
      if (response?.status) {
        setIsWishlist(true);
        await invalidateWishlistRelatedQueries();
        await refetchProductDetail();
        toast.success('Product added to wishlist');
        return;
      }
      toast.error(
        typeof response?.msg === 'string' && response.msg.trim().length
          ? response.msg
          : 'Failed to add to wishlist'
      );
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }, [
    addToWishlistMutation,
    invalidateWishlistRelatedQueries,
    refetchProductDetail,
    removeFromWishlistMutation,
    selectedVariant?._id,
    selectedVariantWishlistItem?._id,
  ]);

  const renderQuickViewImage = useCallback(
    ({ item: imageItem }: { item: { uri: string } }) => (
      <View style={{ width: quickViewImageWidth }}>
        <Image
          source={{ uri: imageItem.uri }}
          className="w-full rounded-[18px] bg-[#F1F5F3]"
          style={{ height: quickViewImageHeight }}
          resizeMode="cover"
        />
      </View>
    ),
    [quickViewImageHeight, quickViewImageWidth]
  );

  return (
    <>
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
            onPress={openQuickView}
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
      </TouchableOpacity>

      <Modal
        isVisible={isQuickViewVisible}
        onBackdropPress={closeQuickView}
        onBackButtonPress={closeQuickView}
        backdropOpacity={0.6}
        style={{ margin: 0 }}
        useNativeDriver
        hideModalContentWhileAnimating
      >
        <View
          pointerEvents="box-none"
          className="flex-1 items-center bg-transparent"
          style={{
            paddingTop: top + 16,
            paddingBottom: bottom + 110,
          }}
        >
          <View
            className="mt-2 w-full flex-row items-center justify-between"
            style={{ width: quickViewWidth }}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={closeQuickView}
              className="h-[42px] w-[42px] items-center justify-center rounded-full bg-black/45"
            >
              <AntDesign name="close" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Pressable
              onPress={openCart}
              className="justify-start items-center self-start bg-black/40 p-[3.9px] rounded-full"
            >
              <CartBagIcon size={38} />
            </Pressable>
          </View>

          <View
            className="mt-4 rounded-3xl bg-white py-3 shadow-black/15 shadow-lg"
            style={{ width: quickViewWidth, elevation: 8 }}
          >
            <FlatList
              horizontal
              data={quickViewImages}
              keyExtractor={(currentImage, index) => `${currentImage.uri}-${index}`}
              renderItem={renderQuickViewImage}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 14 }}
              ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
              snapToInterval={quickViewImageWidth + 12}
              decelerationRate="fast"
            />

            <View className="px-4 pt-3 pb-2">
              <View className="flex-row items-start justify-between">
                <Text
                  numberOfLines={2}
                  className="flex-1 pr-2 text-[15px] font-bold leading-[22px] text-[#111111]"
                >
                  {item?.name || 'Product'}
                </Text>
                <View className="max-w-[42%] items-end">
                  {selectedVariantPricing.hasProductDiscount ? (
                    <>
                      <Text className="mb-0.5 text-[12px] leading-4 text-[#8A8A8A] line-through">
                        {selectedVariantPricing.formattedBaseAmount}
                      </Text>
                      <Text className="text-[17px] font-bold leading-[22px] text-[#181818]">
                        {selectedVariantPricing.formattedEffectiveAmount}
                      </Text>
                    </>
                  ) : (
                    <Text className="text-[17px] font-bold leading-[22px] text-[#181818]">
                      {selectedVariantPricing.formattedEffectiveAmount}
                    </Text>
                  )}
                  <View className="mt-2.5 flex-row items-center">
                    <TouchableOpacity
                      onPress={handleDecreaseQuantity}
                      className="h-7 w-7 items-center justify-center rounded-full bg-black"
                      disabled={selectedQuantity <= 0}
                    >
                      <Text className="text-[20px] font-bold leading-[22px] text-white">-</Text>
                    </TouchableOpacity>
                    <Text className="mx-2 min-w-[22px] text-center text-[18px] leading-[22px] text-[#111111]">
                      {selectedQuantity}
                    </Text>
                    <TouchableOpacity
                      onPress={handleIncreaseQuantity}
                      className="h-7 w-7 items-center justify-center rounded-full bg-black"
                      disabled={isSelectedVariantOutOfStock}
                    >
                      <Text className="text-[20px] font-bold leading-[22px] text-white">+</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {availableSizes.length > 0 ? (
                <View className="mt-[14px] flex-row items-start">
                  <Text className="w-[58px] text-[14px] leading-[22px] text-[#818181]">Size:</Text>
                  <View className="flex-1 flex-row flex-wrap">
                    {availableSizes.map(sizeLabel => {
                      const isActive = selectedSizeLabel === sizeLabel;

                      return (
                        <TouchableOpacity
                          key={sizeLabel}
                          onPress={() => handleSizeSelect(sizeLabel)}
                          className={`mb-2 mr-2 min-h-7 items-center justify-center rounded-[4px] border px-3 ${
                            isActive ? 'border-[#035244] bg-[#035244]' : 'border-[#E7EAED] bg-white'
                          }`}
                        >
                          <Text
                            className={
                              isActive
                                ? 'text-[13px] leading-[18px] text-white'
                                : 'text-[13px] leading-[18px] text-[#031222]'
                            }
                          >
                            {sizeLabel}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {availableColors.length > 0 ? (
                <View className="mt-[14px] flex-row items-start">
                  <Text className="w-[58px] text-[14px] leading-[22px] text-[#818181]">
                    Colour:
                  </Text>
                  <View className="flex-1 flex-row flex-wrap">
                    {availableColors.map(colorName => {
                      const isActive = selectedVariant?.color === colorName;

                      return (
                        <TouchableOpacity
                          key={colorName}
                          onPress={() => handleColorSelect(colorName)}
                          className={`mb-2 mr-2 min-h-7 items-center justify-center rounded-[4px] border px-3 ${
                            isActive ? 'border-[#035244] bg-[#035244]' : 'border-[#E7EAED] bg-white'
                          }`}
                        >
                          <Text
                            className={
                              isActive
                                ? 'text-[13px] leading-[18px] text-white'
                                : 'text-[13px] leading-[18px] text-[#031222]'
                            }
                          >
                            {colorName}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              {isSelectedVariantOutOfStock ? (
                <Text className="mt-[14px] text-[13px] font-semibold leading-[18px] text-red-600">
                  Out of stock
                </Text>
              ) : null}
            </View>
          </View>

          <View
            className="absolute left-4 right-4 flex-row items-center rounded-[36px] bg-white p-[10px] shadow-black/15 shadow-md"
            style={{ bottom: bottom + 12, elevation: 6 }}
          >
            <TouchableOpacity
              onPress={handleWishlist}
              className={`mr-2 items-center rounded-full border border-[#FF04F2] px-4 py-3 ${
                isWishlist ? 'bg-[#FF04F2]' : 'bg-white'
              }`}
            >
              <Favourite height={20} width={20} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleQuickAddToCart}
              disabled={isSelectedVariantOutOfStock}
              className={`mr-2 min-h-12 flex-1 items-center justify-center rounded-full px-4 ${
                isSelectedVariantOutOfStock ? 'bg-gray-300 opacity-60' : 'bg-gray-200'
              }`}
            >
              <Text className={isSelectedVariantOutOfStock ? 'text-gray-500' : 'text-[#111111]'}>
                Add to cart
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleOrderNow}
              disabled={isSelectedVariantOutOfStock}
              className={`ml-2 min-h-12 flex-1 items-center justify-center rounded-full px-4 ${
                isSelectedVariantOutOfStock ? 'bg-red-300 opacity-60' : 'bg-red-500'
              }`}
            >
              <Text className="text-white">Order now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};
