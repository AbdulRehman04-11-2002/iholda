// Create a new component for product categories
import React from 'react';
import { FlatList, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import colors from '../../../theme/colors';
import { useCategoriesQuery } from '../../../services/categories/categories.query';
import type { Category } from '../../../types/CategoryTypes';

type CategoryOption = {
  _id: string | null;
  name: string;
};

type ProductCategoriesProps = {
  onSelectCategory: (categoryId: string | null) => void;
  selectedCategoryId: string | null;
  variant?: 'default' | 'header';
  staticCategories?: CategoryOption[];
};

const ProductCategories = ({
  onSelectCategory,
  selectedCategoryId,
  variant = 'default',
  staticCategories = [],
}: ProductCategoriesProps) => {
  const { data: categoriesResponse, isLoading } = useCategoriesQuery({
    page: 1,
    limit: 20,
    staleTime: 300000, // 5 minutes
  });

  // Add "All" category at the beginning
  const categories = categoriesResponse?.data?.categories as Category[] | undefined;
  const allCategories: CategoryOption[] =
    categories || staticCategories.length > 0 ? [{ _id: null, name: 'For you' }, ...staticCategories] : [];
  const categoryOptions = categories ? [...allCategories, ...categories] : allCategories;

  if (isLoading && categoryOptions.length === 0) {
    return (
      <View className={`py-2 items-center ${variant === 'header' ? 'bg-[#055345]' : ''}`}>
        <ActivityIndicator size="small" color={variant === 'header' ? '#FFE600' : colors.saffron} />
      </View>
    );
  }

  return (
    <View className={`${variant === 'header' ? 'pb-3 pt-1 bg-[#055345]' : 'my-2'}`}>
      <FlatList
        data={categoryOptions}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item._id || 'all'}
        renderItem={({ item }) => (
          <TouchableOpacity
            className={`mx-[6px] ${
              variant === 'header'
                ? 'pb-[6px]'
                : `px-4 py-1 rounded-full ${
                    selectedCategoryId === item._id ? 'bg-[#035244]' : 'bg-gray-100'
                  }`
            }`}
            onPress={() => onSelectCategory(item._id)}
            activeOpacity={0.8}
          >
            {variant === 'header' ? (
              <View className="items-center">
                <Text
                  style={{
                    color: selectedCategoryId === item._id ? '#FFE600' : '#D0D0D0',
                    fontWeight: selectedCategoryId === item._id ? '700' : '400',
                    fontSize: 14,
                  }}
                >
                  {item.name}
                </Text>
                {selectedCategoryId === item._id ? (
                  <View
                    style={{
                      height: 2,
                      backgroundColor: '#FFE600',
                      marginTop: 4,
                      alignSelf: 'center',
                      width: '80%',
                    }}
                  />
                ) : null}
              </View>
            ) : (
              <Text
                className={`${
                  selectedCategoryId === item._id ? 'text-[#FFE600]' : 'text-black'
                } font-medium`}
              >
                {item.name}
              </Text>
            )}
          </TouchableOpacity>
        )}
        contentContainerStyle={{
          paddingHorizontal: variant === 'header' ? 16 : 16,
          alignItems: 'center',
        }}
        ListFooterComponent={
          isLoading ? (
            <View className="px-3">
              <ActivityIndicator
                size="small"
                color={variant === 'header' ? '#FFE600' : colors.saffron}
              />
            </View>
          ) : null
        }
      />
    </View>
  );
};

export default ProductCategories;
