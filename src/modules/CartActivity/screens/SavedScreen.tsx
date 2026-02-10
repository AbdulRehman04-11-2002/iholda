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

const SavedScreen = () => {
  const dispatch = useDispatch();
  const { width: screenWidth } = useWindowDimensions();
  const stateIllustrationWidth = Math.max(220, Math.min(screenWidth - 48, 300));
  const removeBookmarkMutation = useRemoveBookmarkMutation();

  // Fetch bookmark data using useInfiniteQuery
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useEntityBookmarksInfiniteQuery({ entityType: 'product' });

  // Function to handle remove bookmark
  const removeTheBookmark = async bookmarkId => {
    try {
      const result: any = await removeBookmarkMutation.mutateAsync({
        entity: bookmarkId,
        entityType: 'product',
      });
      console.log(result, bookmarkId, 'result');
      if (result.status) {
        // Successfully removed bookmark
        refetch();
      } else {
        // Handle error
        console.error('Failed to remove bookmark:', result);
      }
    } catch (error) {
      console.error('Error removing bookmark:', error);
    }
  };

  // Function to add item to cart
  const handleAddToCart = item => {
    const productDetails = item.entityDetails;
    const product = item?.productDetails;
    if (typeof productDetails?.stock === 'number' && productDetails.stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    dispatch(
      addToCart({
        product: {
          _id: productDetails.product, // Main product ID
          name: product?.name || 'Product', // May need additional API data
          image:
            Array.isArray(productDetails.image) && productDetails.image.length > 0
              ? productDetails.image[0]
              : 'https://picsum.photos/200',
          shopId: productDetails.shop,
        },
        variant: {
          _id: productDetails._id, // Variant ID
          price: productDetails.price,
          size: productDetails.size,
          color: productDetails.color,
          stock: productDetails.stock,
        },
        quantity: 1,
      })
    );
    toast.success('Item added to cart');
  };

  const handleShare = async item => {
    try {
      const productDetails = item?.entityDetails;
      const productName = item?.productDetails?.name;
      const price = productDetails?.price ? `Price: ${productDetails.price} CFA` : '';
      await RNShare.share({
        message: `${productName || 'Product'}${price ? `\n${price}` : ''}`,
      });
    } catch (error) {
      toast.error('Failed to share');
    }
  };

  // Handle loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white" style={{ paddingBottom: 72 }}>
        <SearchingSvg width={stateIllustrationWidth} label="Loading saved items..." />
      </View>
    );
  }

  // Handle error state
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

  // Flatten all pages data
  const bookmarkItems = data?.pages.flatMap(page => page.data) || [];

  // Handle empty bookmarks
  if (bookmarkItems.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white p-4" style={{ paddingBottom: 72 }}>
        <NoItemsFoundSvg width={stateIllustrationWidth} label="You haven't saved any items yet" />
      </View>
    );
  }

  // Helper function to get a valid image URI
  const getImageUri = imageData => {
    // Check if imageData is an array and has items
    if (Array.isArray(imageData) && imageData.length > 0) {
      return { uri: imageData[0] };
    }
    // Check if imageData is a string
    else if (typeof imageData === 'string' && imageData) {
      return { uri: imageData };
    }
    // Default fallback image
    return { uri: 'https://picsum.photos/200' };
  };

  // Render a bookmark item
  const renderBookmarkItem = ({ item }) => {
    const productDetails = item?.entityDetails;
    const productName = item?.productDetails?.name;

    // Safety check for productDetails - prevent app crash if data is malformed
    if (!productDetails) {
      return null;
    }

    return (
      <View className="flex-row bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-center">
        <Image
          resizeMode="cover"
          source={getImageUri(productDetails?.image)}
          className="w-36 h-36 rounded-lg"
        />
        <View className="flex-1 px-3 py-3">
          <Text numberOfLines={2} className="text-black font-semibold">
            {productName || 'Product Name'}
          </Text>
          <Text className="text-gray-500">Price: {productDetails?.price || '0'} CFA</Text>
          <Text className="text-gray-500">
            Size:{' '}
            {Array.isArray(productDetails?.size) && productDetails.size.length > 0
              ? productDetails.size[0]
              : productDetails?.size || 'N/A'}
          </Text>
          <Text className="text-green-600 font-medium text-xs mt-1">
            {productDetails?.stock > 0 ? 'Still in stock' : 'Out of stock'}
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
                disabled={productDetails?.stock <= 0}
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
        keyExtractor={item => item._id}
        renderItem={renderBookmarkItem}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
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
