import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/Ionicons';
import Share from '../../../../assets/svg/shareArrow.svg';
import Api from '../../../services/Api';
import { useNavigation } from '@react-navigation/native';

// Function to fetch past orders
const fetchPastOrders = async () => {
  try {
    const response = await fetch(Api.baseUrl + 'user/orders', {
      method: 'GET',
      headers: {
        ...Api._getAuthorization(),
      },
    });
    
    const data = await response.json();
    return data.data; // Assuming the orders are in data.data array
  } catch (error) {
    console.error('Error fetching past orders:', error);
    throw error;
}
};

const PastOrderItem = ({ item }) => {
  // Format date from createdAt
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: '2-digit'
    });
  };

  const navigation = useNavigation();
  const handleViewPress = (orderId) => {
    console.log(orderId, 'orderId')
    navigation.navigate('MomentsStackNav', {
      screen: 'OrderDetails',
      params: { orderId },
    });
  };
  return (
    <View className="flex-row bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start">
      <Image 
        resizeMode='cover' 
        source={{ uri: 'https://picsum.photos/200' }} // Placeholder as no image in API
        className="w-[142px] h-full rounded-lg" 
      />
      <View className="flex-1 px-3 py-3 justify-between">
        <Text className="text-black font-semibold">Order #{item.orderNumber}</Text>
        <Text className="text-gray-500 text-xs">Amount: {item.amount} {item.currencyUnit}</Text>
        <Text className="text-gray-500 text-xs">Delivery Address: {item.deliveryAddress}</Text>
        <Text className="text-green-600 font-medium text-xs mt-1">{item.orderStatus}</Text>
        
        <View className="flex-row items-center justify-between mt-1">
          <Text className='text-[10px] text-[#000000] mr-1'>
            Date: {formatDate(item.createdAt)}
          </Text>
          <View className='flex-row '>
            <TouchableOpacity onPress={()=>handleViewPress(item?._id)} className="py-2 px-3 bg-[#000000] rounded-full">
              <Text className='text-white text-[10px]'>Review Order</Text>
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

export default function PastOrderScreen() {
  
  const { data: orders, isLoading, isError, refetch } = useQuery(
    'pastOrders', 
    fetchPastOrders,
    {
      onError: (error) => {
        console.error('Error fetching past orders:', error);
      }
    }
  );

  // Loading state
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  // Error state
  if (isError) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-500">Failed to load past orders</Text>
        <TouchableOpacity 
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={refetch}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Empty state
  if (!orders || orders.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <Text className="text-gray-500">No past orders found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={orders}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <PastOrderItem item={item} />}
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
}