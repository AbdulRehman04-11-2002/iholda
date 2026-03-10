import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import ShareIcon from '../../../../assets/svg/shareArrow.svg';
import Favourite from '../../../../assets/svg/Favourite';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import { useProductsWishlistInfiniteQuery } from '../../../services/products/products.query';
import RNShare from 'react-native-share';
import { useQueryClient } from '@tanstack/react-query';
import { productsKeys } from '../../../services/products/products.keys';
import type { WishlistEntry } from '../../../types/ProductTypes';
import { useRemoveFromWishListMutation } from '../../../services/products/products.mutation';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { profileKeys } from '../../../services';
import Screen from '../../../components/Screen';
import MoneyText from '../../../components/price/MoneyText';
import { createProductAppLink, createProductShareMessage } from '../../../utils/deepLinks';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

const WishlistScreen = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { width: screenWidth } = useWindowDimensions();
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const removeFromWishlistMutation = useRemoveFromWishListMutation();

  const toStableId = (value: any): string | null => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length ? trimmed : null;
    }
    if (typeof value === 'number') return String(value);
    if (value && typeof value === 'object') {
      if (typeof value.$oid === 'string' && value.$oid.trim().length) return value.$oid.trim();
      if (typeof value.toString === 'function') {
        const asString = String(value.toString());
        if (asString && asString !== '[object Object]') return asString;
      }
    }
    return null;
  };

  const getWishlistRecordId = (item: any): string | null =>
    toStableId(item?.wishlistId) ??
    toStableId(item?.wishlist?._id) ??
    toStableId(item?.wishlistItemId) ??
    toStableId(item?._id);

  const getVariantId = (item: any): string | null =>
    toStableId(item?.product?._id) ??
    toStableId(item?.productVariant?._id) ??
    toStableId(item?.variant?._id) ??
    toStableId(item?.product);

  const getProductId = (item: any): string | null =>
    toStableId(item?.product?.product?._id) ??
    toStableId(item?.product?.product) ??
    toStableId(item?.productId);

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useProductsWishlistInfiniteQuery();

  const removeFromWishlist = async (item: any) => {
    const wishlistRecordId = getWishlistRecordId(item);
    const productId = getProductId(item);

    if (!wishlistRecordId) {
      toast.error('Unable to remove this item right now');
      return;
    }

    try {
      await removeFromWishlistMutation.mutateAsync(wishlistRecordId);
      queryClient.invalidateQueries({ queryKey: productsKeys.wishlist() });
      queryClient.invalidateQueries({ queryKey: profileKeys.all() });
      productId
        ? queryClient.invalidateQueries({ queryKey: productsKeys.detail(productId) })
        : queryClient.invalidateQueries({
            predicate: query =>
              Array.isArray(query.queryKey) &&
              query.queryKey[0] === productsKeys.all()[0] &&
              query.queryKey[1] === 'detail',
          });
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove from wishlist');
      await queryClient.invalidateQueries({ queryKey: productsKeys.wishlist() });
    }
  };

  // Function to get a valid image source
  const getImageSource = (imageData: string[] | string | undefined | null) => {
    // Check if imageData is an array and has items
    if (Array.isArray(imageData) && imageData.length > 0) {
      return { uri: imageData[0] };
    }
    // Check if imageData is a string
    else if (typeof imageData === 'string') {
      return { uri: imageData };
    }
    // Default fallback image
    return { uri: 'https://picsum.photos/200' };
  };

  const handleShare = async (item: WishlistEntry) => {
    try {
      const product = item?.product;
      const productId = getProductId(item);
      const title = product?.product?.name || product?.name || 'Product';
      if (!productId) {
        toast.error('Unable to share this item right now');
        return;
      }

      const appLink = createProductAppLink(productId);
      await RNShare.open({
        message: createProductShareMessage({
          productId,
          productName: title,
        }),
        title: title ? `Check out ${title}` : 'Check out this product',
        url: appLink,
      });
    } catch (error: any) {
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Wishlist share error:', error);
        toast.error('Failed to share');
      }
    }
  };

  // Function to add item to cart
  const handleAddToCart = async (item: WishlistEntry) => {
    const productData = item.product;
    if (typeof productData?.stock === 'number' && productData.stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    dispatch(
      addToCart({
        product: {
          _id: productData.product._id,
          name: productData.product.name || 'Product',
          image:
            Array.isArray(productData.image) && productData.image.length > 0
              ? productData.image[0]
              : 'https://picsum.photos/200',
          shopId: productData.product.shop,
        },
        variant: {
          _id: productData._id,
          price: productData.price,
          size: productData.size,
          color: productData.color,
          stock: productData.stock,
        },
        quantity: 1,
      })
    );

    try {
      await removeFromWishlist(item);
    } finally {
      toast.success('Item added to cart');
    }
  };

  // Handle loading state
  if (isLoading) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
          <SearchingSvg width={stateIllustrationWidth} label="Loading wishlist..." />
        </View>
      </Screen>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-500">Failed to load wishlist</Text>
        <TouchableOpacity
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={() => refetch()}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Flatten all pages data
  const wishlistItemsRaw = data?.pages.flatMap(page => page.data) || [];
  const wishlistItems = (() => {
    const seen = new Set<string>();
    const result: any[] = [];
    for (const row of wishlistItemsRaw) {
      const recordId = getWishlistRecordId(row);
      const variantId = getVariantId(row);
      const key = recordId ?? variantId ?? `${result.length}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(row);
    }
    return result;
  })();

  // Handle empty wishlist
  if (wishlistItems.length === 0) {
    return (
      <View
        className="flex-1 justify-center items-center bg-white p-4"
        style={{ paddingBottom: 72 }}
      >
        <NoItemsFoundSvg width={stateIllustrationWidth} label="Your wishlist is empty" />
      </View>
    );
  }

  // Render a wishlist item
  const renderWishlistItem = ({ item }: { item: WishlistEntry }) => {
    const product = item.product;
    return (
      <View className="flex-row bg-white rounded-xl shadow-sm shadow-gray-300 border-[1px] border-gray-300 my-2 mx-3 items-center">
        <Image
          resizeMode="cover"
          source={getImageSource(product.image)}
          className="w-36 h-36 rounded-lg"
        />
        <View className="flex-1 px-3 py-3">
          <Text numberOfLines={2} className="text-black font-semibold">
            {product.product?.name || 'Product'}
          </Text>
          <Text className="text-gray-500">
            Price:{' '}
            <MoneyText
              amount={typeof product.price === 'number' ? product.price : 1500}
              sourceCurrency="USD"
              className="text-gray-500"
            />
          </Text>
          <Text className="text-gray-500">Size: {formatMeasurementLabel(product.size)}</Text>
          <Text className="text-green-600 font-medium text-xs mt-1">
            {product.stock > 0 ? 'Still in stock' : 'Out of stock'}
          </Text>

          <View className="flex-row items-center justify-between mt-2">
            <TouchableOpacity
              className="p-2 px-3 bg-[#FF04F2] rounded-full"
              onPress={() => {
                removeFromWishlist(item);
              }}
            >
              <Favourite />
            </TouchableOpacity>

            <View className="flex-row space-x-1">
              <TouchableOpacity
                className="p-2 px-3 bg-gray-200 rounded-full"
                onPress={() => handleAddToCart(item)}
                disabled={product.stock <= 0}
                style={{ opacity: product.stock > 0 ? 1 : 0.5 }}
              >
                <Text>Add to Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleShare(item)}>
                <ShareIcon />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={wishlistItems}
        keyExtractor={(item, index) => {
          const variantId = getVariantId(item);
          if (variantId) return variantId;
          const recordId = getWishlistRecordId(item);
          if (recordId) return recordId;
          return String(index);
        }}
        renderItem={renderWishlistItem}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#FF04F2" />
            </View>
          ) : null
        }
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
};

export default WishlistScreen;
