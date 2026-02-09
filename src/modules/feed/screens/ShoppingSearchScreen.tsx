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
import ProductCategories from '../components/ProductCategories';
import { useMetSearchAllInfiniteQuery } from '../../../services/met/met.query';
import colors from '../../../theme/colors';
import { NoItemsFoundSvg } from '../../../components/NoItemsFound';
import { SearchingSvg } from '../../../components/Loader';

const ShoppingSearchScreen = () => {
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();

  const [searchTxt, setSearchTxt] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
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
    <View className="bg-white flex-1 items-center justify-center">
      <NoItemsFoundSvg />
      <SearchingSvg />
    </View>
  );
};

export default ShoppingSearchScreen;
