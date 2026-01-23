import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/Ionicons';
import Share from '../../../../assets/svg/shareArrow.svg';
import Favourite from '../../../../assets/svg/Favourite';
import Api from '../../../services/Api';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import Toast from 'react-native-toast-message';

const WishlistScreen = () => {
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

  // Fetch wishlist data using useInfiniteQuery
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery({
    queryKey: ['wishlists'],
    queryFn: async ({ pageParam = 1 }: any) => {
      const url = Api.baseUrl+`wishlist?page=${pageParam}&limit=10`;
      const response = await getData(url, abortController.signal);
      return {
        data: response.data.wishlists,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? pageParam + 1 : undefined
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
      onError: (error) => {
        console.error('Error fetching wishlist:', error);
      }
    }
  );

  // Function to handle remove from wishlist
  const removeFromWishlist = async (wishlistId) => {
    try {
     await Api.removeFromWishList(wishlistId);
      // Refetch the data after removal
      refetch();
    } catch (error) {
      console.error('Error removing from wishlist:', error);
    }
  };

  // Function to get a valid image source
  const getImageSource = (imageData) => {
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

  // Function to add item to cart
  const handleAddToCart = (item) => {
    const productData = item.product;
    
    dispatch(addToCart({
      product: {
        _id: productData.product._id,
        name: productData.product.name || "Product",
        image: Array.isArray(productData.image) && productData.image.length > 0 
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
        <ActivityIndicator size="large" color="#FF04F2" />
      </View>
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
  const wishlistItems = data?.pages.flatMap(page => page.data) || [];

  // Handle empty wishlist
  if (wishlistItems.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white p-4">
        <Text className="text-gray-500 text-lg mb-4">Your wishlist is empty</Text>
      </View>
    );
  }

  // Render a wishlist item
  const renderWishlistItem = ({ item }) => {
    const product = item.product;
    
    return (
      <View className="flex-row bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-center">
        <Image 
          resizeMode="cover" 
          source={getImageSource(product.image)}
          className="w-36 h-36 rounded-lg"
        />
        <View className="flex-1 px-3 py-3">
          <Text numberOfLines={2} className="text-black font-semibold">
            {product.product?.name || "Product"}
          </Text>
          <Text className="text-gray-500">Price: {product.price || '1500 CFA'} CFA</Text>
          <Text className="text-gray-500">Size: {product.size || 'S'}</Text>
          <Text className="text-green-600 font-medium text-xs mt-1">
            {product.stock > 0 ? "Still in stock" : "Out of stock"}
          </Text>
          
          <View className="flex-row items-center justify-between mt-2">
            <TouchableOpacity 
              className="p-2 px-3 bg-[#FF04F2] rounded-full"
              onPress={() => removeFromWishlist(item._id)}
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
        data={wishlistItems}
        keyExtractor={(item) => item._id}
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