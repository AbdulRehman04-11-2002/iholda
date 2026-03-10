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
import Icon from 'react-native-vector-icons/FontAwesome';
import ShareIcon from '../../../../assets/svg/shareArrow.svg';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import { useRemoveBookmarkMutation } from '../../../services/bookmarks/bookmarks.mutation';
import { useEntityBookmarksInfiniteQuery } from '../../../services/bookmarks/bookmarks.query';
import RNShare from 'react-native-share';
import { SearchingSvg } from '../../../components/Loader';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import MoneyText from '../../../components/price/MoneyText';
import { createProductAppLink, createProductShareMessage } from '../../../utils/deepLinks';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

const FALLBACK_IMAGE = 'https://picsum.photos/200';

const SavedScreen = () => {
  const dispatch = useDispatch();
  const { width: screenWidth } = useWindowDimensions();
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const removeBookmarkMutation = useRemoveBookmarkMutation();

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useEntityBookmarksInfiniteQuery({ entityType: 'product' });

  // -------------------------
  // Safe normalizers
  // -------------------------
  const getVariant = (entityDetails: any) => {
    const variants = entityDetails?.variants;
    if (Array.isArray(variants) && variants.length > 0) return variants[0];
    // New API shape already returns the variant as entityDetails.
    if (entityDetails && typeof entityDetails === 'object') return entityDetails;
    return null;
  };

  const getProductDetails = (entityDetails: any) => {
    if (!entityDetails || typeof entityDetails !== 'object') return null;
    // New API shape: entityDetails.productDetails
    if (entityDetails?.productDetails) return entityDetails.productDetails;
    // Old shape: entityDetails is product
    return entityDetails;
  };

  const getImageUri = (variant: any) => {
    const img = variant?.image;
    if (Array.isArray(img) && img.length > 0 && typeof img[0] === 'string') return img[0];
    if (typeof img === 'string' && img.trim().length) return img.trim();
    return FALLBACK_IMAGE;
  };

  // -------------------------
  // Flatten infinite pages (matches your response: data.bookmark)
  // -------------------------
  const bookmarkItemsRaw =
    data?.pages?.flatMap((page: any) => page?.data?.bookmark ?? page?.data ?? []) ?? [];

  // de-dupe by bookmark _id (or entity fallback)
  const bookmarkItems = (() => {
    const seen = new Set<string>();
    const out: any[] = [];
    for (const row of bookmarkItemsRaw) {
      const key = String(row?._id ?? row?.entity ?? out.length);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(row);
    }
    return out;
  })();

  const removeTheBookmark = async (entityId: string) => {
    try {
      const result: any = await removeBookmarkMutation.mutateAsync({
        entity: entityId, // your API expects entity/product id here
        entityType: 'product',
      });

      if (result?.status) {
        refetch();
      } else {
        toast.error('Failed to remove bookmark');
        console.error('Failed to remove bookmark:', result);
      }
    } catch (error) {
      toast.error('Failed to remove bookmark');
      console.error('Error removing bookmark:', error);
    }
  };

  const handleAddToCart = (item: any) => {
    const entityDetails = item?.entityDetails;
    const product = getProductDetails(entityDetails);
    const variant = getVariant(entityDetails);

    if (!product || !variant) {
      toast.error('Unable to add to cart', { description: 'Missing product/variant data' });
      return;
    }

    const stock = typeof variant?.stock === 'number' ? variant.stock : 0;
    if (stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    dispatch(
      addToCart({
        product: {
          _id: product?._id, // product id
          name: product?.name || 'Product',
          image: getImageUri(variant),
          shopId: entityDetails?.shop?._id ?? entityDetails?.shop ?? product?.shop?._id ?? product?.shop,
        },
        variant: {
          _id: variant?._id, // variant id
          price: variant?.price,
          size: formatMeasurementLabel(variant?.size, product?.measurementTypeUnit),
          color: variant?.color,
          stock: variant?.stock,
        },
        quantity: 1,
      })
    );

    toast.success('Item added to cart');
  };

  const handleShare = async (item: any) => {
    try {
      const product = getProductDetails(item?.entityDetails);
      const productName = product?.name || 'Product';
      const productId = product?._id;

      if (!productId) {
        toast.error('Unable to share this item right now');
        return;
      }

      const appLink = createProductAppLink(productId);

      await RNShare.open({
        message: createProductShareMessage({
          productId,
          productName,
        }),
        title: productName ? `Check out ${productName}` : 'Check out this product',
        url: appLink,
      });
    } catch (error: any) {
      // react-native-share throws error on cancel, so check if it's an actual error
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Saved item share error:', error);
        toast.error('Failed to share');
      }
    }
  };

  // -------------------------
  // States
  // -------------------------
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
        <SearchingSvg width={stateIllustrationWidth} label="Loading saved items..." />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-500">Failed to load bookmarks</Text>
        <TouchableOpacity
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={() => refetch()}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (bookmarkItems.length === 0) {
    return (
      <View
        className="flex-1 justify-center items-center bg-white p-4"
        style={{ paddingBottom: 72 }}
      >
        <NoItemsFoundSvg width={stateIllustrationWidth} label="You haven't saved any items yet" />
      </View>
    );
  }

  const renderBookmarkItem = ({ item }: { item: any }) => {
    const entityDetails = item?.entityDetails;
    const product = getProductDetails(entityDetails);
    const variant = getVariant(entityDetails);

    const imgUri = getImageUri(variant);
    const price = typeof variant?.price === 'number' ? variant.price : undefined;
    const size = variant?.size;
    const stock = typeof variant?.stock === 'number' ? variant.stock : 0;

    return (
      <View className="flex-row bg-white rounded-xl shadow-sm shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-center">
        <Image resizeMode="cover" source={{ uri: imgUri }} className="w-36 h-36 rounded-lg" />

        <View className="flex-1 px-3 py-3">
          <Text numberOfLines={2} className="text-black font-semibold">
            {product?.name || 'Product'}
          </Text>

          <Text className="text-gray-500">
            Price:{' '}
            <MoneyText
              amount={typeof price === 'number' ? price : 1500}
              sourceCurrency="USD"
              className="text-gray-500"
            />
          </Text>
          <Text className="text-gray-500">
            Size: {formatMeasurementLabel(size, product?.measurementTypeUnit)}
          </Text>

          <Text className="text-green-600 font-medium text-xs mt-1">
            {stock > 0 ? 'Still in stock' : 'Out of stock'}
          </Text>

          <View className="flex-row items-center justify-between mt-2">
            <TouchableOpacity
              className="py-1 px-3 bg-[#000000] rounded-full"
              onPress={() => removeTheBookmark(item?.entity)}
            >
              <Icon name="bookmark" color="white" size={16} />
            </TouchableOpacity>

            <View className="flex-row space-x-1">
              <TouchableOpacity
                className="p-2 px-3 bg-gray-200 rounded-full"
                onPress={() => handleAddToCart(item)}
                disabled={stock <= 0}
                style={{ opacity: stock > 0 ? 1 : 0.5 }}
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
        data={bookmarkItems}
        keyExtractor={(item: any) => String(item?._id ?? item?.entity)}
        renderItem={renderBookmarkItem}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-4">
              <ActivityIndicator size="small" color="#000000" />
            </View>
          ) : null
        }
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
};

export default SavedScreen;
