// Create a new component for product categories
import React, { useState, useEffect } from 'react';
import { FlatList, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';
import colors from '../../../theme/colors';

const ProductCategories = ({ onSelectCategory, selectedCategoryId }) => {
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${Api.baseUrl}category/?page=1&limit=20`, {
        method: 'GET',
        headers: {
          ...Api._getAuthorization(),
        },
      });
      
      const data = await response.json();
      return data.data.categories || [];
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  };

  const { data: categories, isLoading } = useQuery({
    queryKey: ['productCategories'],
    queryFn: fetchCategories,
    staleTime: 300000, // 5 minutes
  });

  // Add "All" category at the beginning
  const allCategories = categories ? [
    { _id: null, name: 'For you' },
    ...categories
  ] : [];

  if (isLoading) {
    return (
      <View className="py-2 items-center">
        <ActivityIndicator size="small" color={colors.saffron} />
      </View>
    );
  }

  return (
    <View className="my-2">
      <FlatList
        data={allCategories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item._id || 'all'}
        renderItem={({ item }) => (
          <TouchableOpacity
            className={`px-4 py-1 mx-[1px] rounded-full ${
              selectedCategoryId === item._id ? 'bg-[#035244]' : 'bg-gray-100'
            }`}
            onPress={() => onSelectCategory(item._id)}
          >
            <Text
              className={`${
                selectedCategoryId === item._id ? 'text-[#FFE600]' : 'text-black'
              } font-medium`}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingHorizontal: 16 }}
      />
    </View>
  );
};

export default ProductCategories;