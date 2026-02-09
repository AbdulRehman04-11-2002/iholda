import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import Icons from '../../../components/Icons';
import CartBagIcon from '../../../components/CartBagIcon';
import useDebouncedValue from '../../../hooks/useDebounce';
import { SearchShopping } from '../components/Search/SearchShopping';
import ProductModal from '../components/Search/ProductModal';
import ProductCategories from '../components/ProductCategories';
import { useMetSearchAllInfiniteQuery } from '../../../services/met/met.query';
import colors from '../../../theme/colors';

const ShoppingSearchScreen = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  const [searchTxt, setSearchTxt] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);

  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);

  const { data, fetchNextPage, hasNextPage, refetch, isLoading, isFetchingNextPage } =
    useMetSearchAllInfiniteQuery({
      type: 'shopping',
      search: debouncedSearchTerm ?? '',
      limit: 10,
      productCategory: selectedCategoryId || undefined,
    });

  useEffect(() => {
    if (debouncedSearchTerm !== undefined || selectedCategoryId !== undefined) {
      refetch().finally(() => setIsTabLoading(false));
    }
  }, [debouncedSearchTerm, selectedCategoryId, refetch]);

  useEffect(() => {
    if (isFocused && !isLoading && !isFetchingNextPage && !data) {
      refetch();
    }
  }, [isFocused, isLoading, isFetchingNextPage, data, refetch]);

  useEffect(() => {
    if (data) {
      setInitialLoading(false);
    }
  }, [data]);

  const makePairs = (arr: any[]) => {
    if (!arr || !Array.isArray(arr)) return [];

    const pairs = [];
    for (let i = 0; i < arr.length; i += 2) {
      if (i + 1 < arr.length) {
        pairs.push([arr[i], arr[i + 1]]);
      } else {
        pairs.push([arr[i]]);
      }
    }
    return pairs;
  };

  const normalizeData = (items: any[]) => {
    if (!items || !Array.isArray(items)) return [];
    return items.filter(Boolean);
  };

  const shoppingData = makePairs(
    normalizeData(data?.pages?.flatMap(page => page?.data?.shopping || []) || [])
  );

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategoryId(categoryId);
    setIsTabLoading(true);
  };

  const renderShoppingItem = (item: any) => {
    if (!item) return null;

    return (
      <SearchShopping
        item={item}
        onPress={() =>
          navigation.navigate('ProductDetailScreen', {
            itemId: item._id,
            previousScreen: 'ShoppingSearchScreen',
          })
        }
        setModalVisible={() => {
          setSelectedProduct(item);
          setModalVisible(true);
        }}
      />
    );
  };

  const renderEmptyComponent = () => (
    <Text className="text-center text-base text-black">No shopping items found</Text>
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Error refreshing shopping search:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onEndReached = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const shouldShowLoader = initialLoading || isTabLoading || isLoading;

  return (
    <View className="bg-white flex-1">
      <ProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        product={selectedProduct}
      />

      <View className="bg-[#055345]">
        <View className="py-[24px] px-2 flex-row items-center">
          {/* Back */}
          <TouchableOpacity
            onPress={() =>
              navigation.canGoBack() ? navigation.goBack() : navigation.navigate('FeedStack')
            }
            className="pl-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons name="arrow-back-ios" color="#FFE600" size={24} />
          </TouchableOpacity>

          {/* Search (flexes) */}
          <View className="flex-1 ml-2 relative">
            <TextInput
              value={searchTxt}
              onChangeText={setSearchTxt}
              placeholder="search item"
              placeholderTextColor="#FFE600"
              style={{
                color: '#FFE600',
                borderColor: '#FFE600',
                borderWidth: 1,
                backgroundColor: 'transparent',
              }}
              className="rounded-[45px] text-[14px] pl-[27px] py-[8px] pr-[40px]"
            />

            {/* Search icon inside input */}
            <TouchableOpacity className="absolute right-3 top-1/2 -translate-y-1/2">
              <Icons.SearchIcon color="#FFE600" width="20" height="20" />
            </TouchableOpacity>
          </View>

          {/* Cart (fixed) */}
          <TouchableOpacity
            onPress={() => navigation.navigate('ShopActivity')}
            className="ml-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <CartBagIcon textColor="#FFE600" />
          </TouchableOpacity>
        </View>

        <ProductCategories
          variant="header"
          onSelectCategory={handleCategorySelect}
          selectedCategoryId={selectedCategoryId}
        />
      </View>

      <View style={{ height: 10 }} />

      <View>
        {shouldShowLoader ? (
          <View className="items-center justify-center mt-[60%]">
            <ActivityIndicator size={40} color={colors.saffron} />
          </View>
        ) : (
          <FlatList
            contentContainerStyle={{ paddingBottom: '38%', paddingHorizontal: 10 }}
            data={shoppingData}
            keyExtractor={(item, i) =>
              (Array.isArray(item) ? item.map(x => x?._id).join('-') : item?._id) || i.toString()
            }
            renderItem={({ item }) => (
              <View className="flex-row w-full justify-between">
                {Array.isArray(item) ? (
                  <>
                    {renderShoppingItem(item[0])}
                    {item[1] ? renderShoppingItem(item[1]) : <View className="w-[49%]" />}
                  </>
                ) : (
                  renderShoppingItem(item)
                )}
              </View>
            )}
            ListEmptyComponent={!shouldShowLoader && renderEmptyComponent()}
            onEndReached={onEndReached}
            onEndReachedThreshold={0.3}
            ListFooterComponent={
              isFetchingNextPage ? <ActivityIndicator size={28} color={colors.saffron} /> : null
            }
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          />
        )}
      </View>
    </View>
  );
};

export default ShoppingSearchScreen;
