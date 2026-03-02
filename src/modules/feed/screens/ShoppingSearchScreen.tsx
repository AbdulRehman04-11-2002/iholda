import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import Icons from '../../../components/Icons';
import CartBagIcon from '../../../components/CartBagIcon';
import useDebouncedValue from '../../../hooks/useDebounce';
import { SearchShopping } from '../components/Search/SearchShopping';
import ProductCategories from '../components/ProductCategories';
import { useMetSearchAllInfiniteQuery } from '../../../services/met/met.query';
import { useJoinToSaveProductsInfiniteQuery } from '../../../services/products/products.query';
import colors from '../../../theme/colors';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';
import Screen from '../../../components/Screen';

const JOIN2SAVE_CATEGORY_ID = 'join-to-save';

type ShoppingSearchItem = {
  _id: string;
  name: string;
  shop?: string;
  image?: string;
  averageRating?: number | null;
  variants?: Array<{
    _id: string;
    image?: string[];
    price?: number;
    size?: string | number | null;
    color?: string | null;
    stock?: number;
  }>;
};

type ShoppingRow = [ShoppingSearchItem, ShoppingSearchItem?];

const ShoppingSearchScreen = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const { width: screenWidth } = useWindowDimensions();

  const [searchTxt, setSearchTxt] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isTabLoading, setIsTabLoading] = useState(false);

  const debouncedSearchTerm = useDebouncedValue(searchTxt, 200);
  const isJoinToSaveSelected = selectedCategoryId === JOIN2SAVE_CATEGORY_ID;
  const productCategory =
    selectedCategoryId && !isJoinToSaveSelected ? selectedCategoryId : undefined;

  const {
    data: metData,
    fetchNextPage: fetchNextMetPage,
    hasNextPage: hasNextMetPage,
    refetch: refetchMetSearch,
    isLoading: isMetLoading,
    isFetchingNextPage: isFetchingNextMetPage,
  } = useMetSearchAllInfiniteQuery({
    type: 'shopping',
    search: debouncedSearchTerm ?? '',
    limit: 10,
    productCategory,
    enabled: !isJoinToSaveSelected,
  });

  const {
    data: joinToSaveData,
    fetchNextPage: fetchNextJoinToSavePage,
    hasNextPage: hasNextJoinToSavePage,
    refetch: refetchJoinToSave,
    isLoading: isJoinToSaveLoading,
    isFetchingNextPage: isFetchingNextJoinToSavePage,
  } = useJoinToSaveProductsInfiniteQuery({
    search: debouncedSearchTerm ?? '',
    limit: 20,
    enabled: isJoinToSaveSelected,
  });

  const activeData = isJoinToSaveSelected ? joinToSaveData : metData;
  const activeRefetch = isJoinToSaveSelected ? refetchJoinToSave : refetchMetSearch;
  const activeIsLoading = isJoinToSaveSelected ? isJoinToSaveLoading : isMetLoading;
  const activeIsFetchingNextPage = isJoinToSaveSelected
    ? isFetchingNextJoinToSavePage
    : isFetchingNextMetPage;
  const activeHasNextPage = isJoinToSaveSelected ? hasNextJoinToSavePage : hasNextMetPage;
  const activeFetchNextPage = isJoinToSaveSelected ? fetchNextJoinToSavePage : fetchNextMetPage;

  useEffect(() => {
    if (isFocused && !activeIsLoading && !activeIsFetchingNextPage && !activeData) {
      activeRefetch();
    }
  }, [activeData, activeIsFetchingNextPage, activeIsLoading, activeRefetch, isFocused]);

  useEffect(() => {
    if (isTabLoading && !activeIsLoading) {
      setIsTabLoading(false);
    }
  }, [activeIsLoading, isTabLoading]);

  useEffect(() => {
    if (activeData) {
      setInitialLoading(false);
    }
  }, [activeData]);

  const makePairs = <T,>(arr: T[]): Array<[T, T?]> => {
    if (!arr || !Array.isArray(arr)) return [];

    const pairs: Array<[T, T?]> = [];
    for (let i = 0; i < arr.length; i += 2) {
      if (i + 1 < arr.length) {
        pairs.push([arr[i], arr[i + 1]]);
      } else {
        pairs.push([arr[i]]);
      }
    }
    return pairs;
  };

  const normalizeData = <T,>(items: Array<T | null | undefined>) => {
    if (!items || !Array.isArray(items)) return [];
    return items.filter(Boolean) as T[];
  };

  const shoppingItems: ShoppingSearchItem[] = isJoinToSaveSelected
    ? normalizeData<ShoppingSearchItem>(joinToSaveData?.pages?.flatMap(page => page?.data || []) || [])
    : normalizeData<ShoppingSearchItem>(metData?.pages?.flatMap(page => page?.data?.shopping || []) || []);
  const shoppingData = makePairs(shoppingItems);

  const handleCategorySelect = (categoryId: string | null) => {
    if (selectedCategoryId === categoryId) {
      return;
    }

    setSelectedCategoryId(categoryId);
    setIsTabLoading(true);
  };

  const renderShoppingItem = (item: ShoppingSearchItem | undefined) => {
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
      />
    );
  };

  const emptyStateWidth = Math.max(220, Math.min(screenWidth - 48, 300));

  const renderEmptyComponent = () => (
    <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
      <NoItemsFoundSvg width={emptyStateWidth} label="No shopping items found" />
    </View>
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await activeRefetch();
    } catch (error) {
      console.error('Error refreshing shopping search:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onEndReached = () => {
    if (activeHasNextPage && !activeIsFetchingNextPage) {
      activeFetchNextPage();
    }
  };

  const shouldShowLoader = initialLoading || isTabLoading || activeIsLoading;
  const showInitialLoader = shouldShowLoader && shoppingData.length === 0;

  return (
    <Screen background="#055345" statusBarStyle="light-content">
      <View className="bg-white flex-1">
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
                className="rounded-[45px] text-[14px] pl-[45px] py-[8px] pr-[16px]"
              />
              <TouchableOpacity className="absolute left-3 top-[43%] -translate-y-1/2">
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
            staticCategories={[{ _id: JOIN2SAVE_CATEGORY_ID, name: 'Join2Save' }]}
          />
        </View>

        <View style={{ height: 10 }} />

        <View className="flex-1">
          {showInitialLoader ? (
            <View className="flex-1 items-center justify-center" style={{ paddingBottom: 72 }}>
              <SearchingSvg width={emptyStateWidth} label="Searching products..." />
            </View>
          ) : (
            <FlatList<ShoppingRow>
              contentContainerStyle={{
                paddingBottom: 120,
                paddingHorizontal: 10,
                flexGrow: shoppingData.length === 0 ? 1 : 0,
              }}
              data={shoppingData}
              keyExtractor={(item, i) => item.map(product => product?._id).join('-') || i.toString()}
              renderItem={({ item }) => (
                <View className="flex-row w-full justify-between">
                  <>
                    {renderShoppingItem(item[0])}
                    {item[1] ? renderShoppingItem(item[1]) : <View className="w-[49%]" />}
                  </>
                </View>
              )}
              ListEmptyComponent={!showInitialLoader ? renderEmptyComponent() : null}
              onEndReached={onEndReached}
              onEndReachedThreshold={0.3}
              ListFooterComponent={
                activeIsFetchingNextPage ? (
                  <View className="py-4">
                    <ActivityIndicator size={28} color={colors.saffron} />
                  </View>
                ) : null
              }
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            />
          )}
        </View>
      </View>
    </Screen>
  );
};

export default ShoppingSearchScreen;
