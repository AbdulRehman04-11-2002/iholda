import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList, ActivityIndicator } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { useDispatch } from 'react-redux';
import { addToLiveCart } from '../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import { sW } from '../../../utils/helpers';
import { useProductsInfiniteQuery } from '../../../services/products/products.query';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  channelName?: string | null;
  liveSellerId?: string | null;
}

export const BrowseItems = ({ isVisible, setIsVisible, channelName, liveSellerId }: Props) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const SPACING = 20;
  const ItemWidth = sW / 2 - SPACING * 1.5;

  // Debounce implementation
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 500); // 500ms delay

    return () => {
      clearTimeout(debounceTimeout);
    };
  }, [searchInput]);

  // Fetch products using useInfiniteQuery
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useProductsInfiniteQuery({ search: searchQuery, enabled: isVisible });

  // Flatten all pages data
  const products = data?.pages.flatMap(page => page.data) || [];

  // Handle adding to cart
  const handleAddToCart = useCallback((item: any) => {
    if (!channelName || !liveSellerId) {
      toast.error('Live order session is unavailable');
      return;
    }

    const variant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
    if (variant) {
      if (typeof variant.stock === 'number' && variant.stock <= 0) {
        toast.error('Out of stock', { description: 'This item is currently unavailable' });
        return;
      }

      dispatch(
        addToLiveCart({
          product: {
            _id: item._id,
            name: item.name || 'Product',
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
          channelName,
          liveSellerId,
        })
      );

      toast.success('Item added to cart');
    } else {
      toast.error('Cannot add to cart', { description: 'Product variant not available' });
    }
  }, [channelName, dispatch, liveSellerId]);

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchInput('');
    setSearchQuery('');
  }, []);

  // Render product item
  const renderItem = useCallback(
    ({ item }) => {
      const variant = item.variants && item.variants.length > 0 ? item.variants[0] : null;
      const imageUri = item.image || 'https://picsum.photos/200';
      const price = variant ? variant.price : '0';

      return (
        <TouchableOpacity
          style={{
            width: ItemWidth,
          }}
          className="rounded-[15px] border-2 border-[#0000001a]"
        >
          <Image
            source={{ uri: imageUri }}
            style={{ height: ItemWidth, width: ItemWidth, borderRadius: 15 }}
            resizeMode="cover"
          />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
              paddingHorizontal: SPACING / 2,
              alignContent: 'center',
              alignItems: 'center',
              paddingVertical: SPACING / 2,
            }}
          >
            <View>
              <Text className="text-black font-[200] text-[10px]" numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={{ color: '#000', fontWeight: 'bold', marginTop: SPACING / 2 }}>
                {typeof price === 'number' ? `${price} CFA` : price}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleAddToCart(item)}>
              <AntDesign name="pluscircle" size={30} color="black" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      );
    },
    [ItemWidth, SPACING, handleAddToCart]
  );

  // Render empty list component
  const renderEmptyList = () => {
    if (isLoading && !isFetchingNextPage) {
      return (
        <View className="flex-1 justify-center items-center py-10">
          <ActivityIndicator size="small" color="black" />
          <Text className="mt-2 text-gray-500">Loading products...</Text>
        </View>
      );
    }

    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="text-gray-500 text-lg">No products found</Text>
        {searchQuery ? (
          <TouchableOpacity
            className="mt-2 px-4 py-2 bg-gray-200 rounded-full"
            onPress={clearSearch}
          >
            <Text>Clear Search</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  // Render error state
  const renderError = () => (
    <View className="flex-1 justify-center items-center py-10">
      <Text className="text-red-500 mb-2">Failed to load products</Text>
      <TouchableOpacity className="px-4 py-2 bg-gray-200 rounded-full" onPress={() => refetch()}>
        <Text>Retry</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-[20px] w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Browse Items
            </Text>
            <View />
          </View>

          <View className="my-8">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchInput}
              onChangeText={setSearchInput}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search Products"
              customInputClass="text-black py-2"
              rightComponent={
                searchInput.length > 0 ? (
                  <TouchableOpacity onPress={clearSearch} style={{ padding: 8 }}>
                    <AntDesign name="close" size={16} color="gray" />
                  </TouchableOpacity>
                ) : null
              }
            />
            {isLoading && searchQuery !== '' && (
              <Text className="text-xs text-gray-500 mt-1 ml-2">Searching...</Text>
            )}
          </View>

          {isError ? (
            renderError()
          ) : (
            <FlatList
              data={products}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              keyExtractor={item => item._id || Math.random().toString()}
              renderItem={renderItem}
              onEndReached={() => hasNextPage && fetchNextPage()}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130, flexGrow: 1 }}
              columnWrapperStyle={{ gap: SPACING / 2 }}
              ListFooterComponent={() =>
                isFetchingNextPage ? (
                  <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
                ) : null
              }
              refreshing={isLoading && !isFetchingNextPage && searchQuery === ''}
              onRefresh={refetch}
              ListEmptyComponent={renderEmptyList}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};
