import React from 'react';
import { View, Text, Image, TouchableOpacity, TextInput, FlatList, ActivityIndicator } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import { useNavigation } from '@react-navigation/native';
import { useInfiniteQuery } from 'react-query';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import Toast from 'react-native-toast-message';
import Api from '../../../services/Api';
import Icons from '../../../components/Icons';

const BrowseCatalogScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const abortController = new AbortController();
  const [searchQuery, setSearchQuery] = React.useState('');

  // Function to fetch data from API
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

  // Fetch products using useInfiniteQuery
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery(
    ['products', searchQuery],
    async ({ pageParam = 1 }) => {
      const url = Api.baseUrl + `products/?page=${pageParam}&limit=10${searchQuery ? `&search=${searchQuery}` : ''}`;
      const response = await getData(url, abortController.signal);
      return {
        data: response.data.products,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? pageParam + 1 : undefined
      };
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextPage,
      onError: (error) => {
        console.error('Error fetching products:', error);
      }
    }
  );

  // Handle adding to cart
  const handleAddToCart = (item) => {
    // Get the first variant or use a default if none exists
    const variant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
    if (variant) {
      dispatch(addToCart({
        product: {
          _id: item._id,
          name: item.name || "Product",
          image: item.image || 'https://picsum.photos/200',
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
      }));
      
      Toast.show({
        type: 'success',
        text1: 'Item added to cart',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Cannot add to cart',
        text2: 'Product variant not available',
      });
    }
  };

  // Flatten all pages data
  const products = data?.pages.flatMap(page => page.data) || [];

  // Handle search input
  const handleSearch = (text) => {
    setSearchQuery(text);
    // Debounce implementation can be added here if needed
  };

  // Render product item for the FlatList
  const renderItem = ({ item }) => (
    <ProductCard item={item} onAddToCart={() => handleAddToCart(item)} />
  );

  // Handle loading state
  if (isLoading && !isFetchingNextPage) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#006400" />
      </View>
    );
  }

  // Handle error state
  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Text className="text-red-500">Failed to load products</Text>
        <TouchableOpacity 
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={() => refetch()}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100">
      {/* Header */}
      <View className="flex-row justify-between items-center p-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-base font-medium">Browse Catalog</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ShopActivity')}>
          <Icons.LeaderBoardIcon color={'white'} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View className="px-8 mb-6">
        <View className="flex-row items-center bg-gray-200 rounded-full px-6">
          <Feather name="search" size={20} color="gray" />
          <TextInput
            placeholder="Search products..."
            className="ml-2 flex-1 text-gray-800"
            placeholderTextColor="gray"
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>
      </View>

      {/* Product Grid */}
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between', paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-4 items-center">
              <ActivityIndicator size="small" color="#006400" />
            </View>
          ) : null
        }
        refreshing={isLoading}
        onRefresh={refetch}
        ListEmptyComponent={
          !isLoading && (
            <View className="flex-1 justify-center items-center p-4">
              <Text className="text-gray-500 text-lg">No products found</Text>
            </View>
          )
        }
      />
    </View>
  );
};

const ProductCard = ({ item, onAddToCart }) => {
  const navigation = useNavigation();
  const variant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
  const hasDiscount = variant && variant.discount;
  
  const handleProductPress = () => {
    navigation.navigate('ProductDetailScreen', { 
      item: item, 
      previousScreen: 'BrowseCatalogScreen' 
    });
  };

  // Get placeholder image index based on item ID to have variety
  

  const imageUri = item.image || `https://picsum.photos/id/200/300`;
  const price = variant ? variant.price : '0';
  const isBookmarked = variant && variant.isBookmarked;

  return (
    <TouchableOpacity 
      onPress={handleProductPress} 
      className="w-[48%] bg-white rounded-lg mb-4 overflow-hidden"
    >
      {/* Product Image */}
      <View className="relative">
        <Image
          source={{ uri: imageUri }}
          className="w-full h-52 rounded-t-lg"
          resizeMode="cover"
        />
        
        {/* Rating Badge */}
        <View className="absolute top-2 right-2 bg-gray-200 rounded-full px-2 py-1 flex-row items-center">
          <Text className="text-xs mr-1">4.0</Text>
          <AntDesign name="star" size={10} color="#FFD700" />
        </View>
        
        {/* Discount Badge */}
        {hasDiscount && (
          <View className="absolute bottom-0 left-0 right-0 bg-red-600 py-1">
            <Text className="text-white text-xs text-center font-medium">Join&Save 10%</Text>
          </View>
        )}
        
        {/* Bookmark Badge */}
        {isBookmarked && (
          <View className="absolute top-2 left-2">
            <AntDesign name="heart" size={16} color="red" />
          </View>
        )}
      </View>

      {/* Product Info */}
      <View className="p-2">
        <Text className="text-xs text-gray-800" numberOfLines={2}>
          {item.name}
        </Text>
        <View className="flex-row justify-between items-center mt-1">
          <Text className="text-red-500 font-medium text-sm">
            {typeof price === 'number' ? `${price} CFA` : price}
          </Text>
          <TouchableOpacity 
            className="bg-green-800 rounded-full p-1"
            onPress={onAddToCart}
          >
            <Entypo name="plus" size={16} color="#FFD700" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default BrowseCatalogScreen;