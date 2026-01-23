import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/FontAwesome';
import Share from '../../../../assets/svg/shareArrow.svg';
import Api from '../../../services/Api';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import Toast from 'react-native-toast-message';

const SavedScreen = () => {
  const navigation = useNavigation();
  const abortController = new AbortController();
  const dispatch = useDispatch();

  async function getData(url = '', signal) {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        ...Api._getAuthorization(),
      },
      signal,
    });
    return { ...(await response.json()), status: response.status };
  }

  // Fetch bookmark data using useInfiniteQuery
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: ['bookmarks'],
    queryFn: async ({ pageParam = 1 }: any) => {
      const url = Api.baseUrl + `bookmark/?entityType=product&page=${pageParam}&limit=10`;
      const response = await getData(url, abortController.signal);
      return {
        data: response.data.bookmark,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? pageParam + 1 : undefined
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
      onError: (error) => {
        console.error('Error fetching bookmarks:', error);
      }
    }
  );

  // Function to handle remove bookmark
  const removeTheBookmark = async (bookmarkId) => {
    try {
      const result = await Api.removeBookmark(bookmarkId);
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
  const handleAddToCart = (item) => {
    const productDetails = item.entityDetails;
    const product = item?.productDetails;
    dispatch(addToCart({
      product: {
        _id: productDetails.product, // Main product ID
        name: product?.name || "Product", // May need additional API data
        image: Array.isArray(productDetails.image) && productDetails.image.length > 0 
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
    }));
    Toast.show({
      type: 'success',
      text1: 'Item added to cart',
    });
  };

  // Handle loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#000000" />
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
      <View className="flex-1 justify-center items-center bg-white p-4">
        <Text className="text-gray-500 text-lg mb-4">You haven't saved any items yet</Text>
      </View>
    );
  }

  // Helper function to get a valid image URI
  const getImageUri = (imageData) => {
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
            {productName || "Product Name"}
          </Text>
          <Text className="text-gray-500">Price: {productDetails?.price || '0'} CFA</Text>
          <Text className="text-gray-500">
            Size: {Array.isArray(productDetails?.size) && productDetails.size.length > 0 
              ? productDetails.size[0] 
              : (productDetails?.size || 'N/A')}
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
              <TouchableOpacity>
                <Share />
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
        keyExtractor={(item) => item._id}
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