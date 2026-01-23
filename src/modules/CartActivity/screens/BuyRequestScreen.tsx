import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/Ionicons';
import Api from '../../../services/Api';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const BuyRequestScreen = () => {
  const navigation = useNavigation();
  const abortController = new AbortController();

  // Helper function to fetch data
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

  // Fetch friend order requests data
  const {
    data,
    isLoading,
    isError,
    refetch
  } = useQuery({
    queryKey: ['friendOrderRequests'],
    queryFn: async () => {
      const url = Api.baseUrl + 'user/get-Friend-orders';
      const response = await getData(url, abortController.signal);
      return response.data.friendOrderRequests;
    },
    onError: (error) => {
      console.error('Error fetching friend order requests:', error);
    },
  });

  // Function to handle friend order status toggle (accept/reject)
  const handleToggleStatus = async (orderId, status) => {
    try {
      const response = await Api.toggleFriendOrderStatus({
        orderId,
        status
      });
      
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: status === 'accepted' ? 'Order accepted successfully' : 'Order rejected successfully',
        });
        
        // Refetch data after status change
        refetch();
      } else {
        Toast.show({
          type: 'error',
          text1: response.message || `Failed to ${status} order`,
        });
      }
    } catch (error) {
      console.error(`Error ${status} order:`, error);
      Toast.show({
        type: 'error',
        text1: `Failed to ${status} order`,
        text2: 'Please try again',
      });
    }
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
        <Text className="text-red-500">Failed to load friend order requests</Text>
        <TouchableOpacity 
          className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
          onPress={() => refetch()}
        >
          <Text>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle empty requests
  if (!data || data.friendsOrders.length === 0) {
    return (
      <View className="flex-1 justify-center items-center bg-white p-4">
        <Text className="text-gray-500 text-lg mb-4">No friend order requests</Text>
      </View>
    );
  }

  // Component to render a single buy request item
  const BuyRequestItem = ({ item }) => {
    const [expanded, setExpanded] = useState(false);
    const product = item.variants.product;
    
    return (
      <View className="flex-1 bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start pt-2">
        <View className="flex-row">
          <Image 
            resizeMode="cover" 
            source={{ uri: product.image || 'https://picsum.photos/200' }} 
            className="w-[142px] h-full rounded-l-xl" 
          />
          <View className="flex-1 px-3 py-3 justify-between">
            <Text className="text-black font-semibold" numberOfLines={2}>{product.name}</Text>
            <Text className="text-gray-500 text-xs">Price: {item.variants.price || '1500 CFA'}</Text>
            <Text className="text-gray-500 text-xs">Size: {item.variants.size || 'M'}</Text>
            <Text className="text-green-600 font-medium text-xs mt-3">
              {item.variants.stock > 0 ? 'Still in stock' : 'Out of stock'}
            </Text>
            
            <View className="flex-row items-center justify-between mt-1 w-full">
              <TouchableOpacity 
                className="flex-1 py-2 bg-[#EBEBEB] rounded-full mr-1"
                onPress={() => handleToggleStatus(item._id, 'rejected')}
              >
                <Text className="text-black text-sm text-center">Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className="flex-1 py-2 bg-[#FF3A3A] rounded-full ml-1"
                onPress={() => handleToggleStatus(item._id, 'accepted')}
              >
                <Text className="text-white text-sm text-center">Accept & Buy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        
        <View className="flex-row items-center mt-3 mx-3">
          <Image 
            source={{ uri: item.sender.photo || 'https://picsum.photos/200' }} 
            className="w-10 h-10 rounded-full" 
          />
          <Text className="ml-2 font-medium">@{item.sender.userName}</Text>
        </View>
        
        {/* Message Section - replace with actual message when available in API */}
        {/* <Text className="mt-2 text-gray-700 mx-3 mb-3">
          {expanded ? (
            <Text>
              Hi, could you help me pay for this item? I am currently short of cash and I will need this item for an upcoming event.
              <TouchableOpacity onPress={() => setExpanded(false)}>
                <Text className="text-blue-600"> view less</Text>
              </TouchableOpacity>
            </Text>
          ) : (
            <Text>
              Hi, could you help me pay for this item? I am currently short of cash and I will need this...
              <TouchableOpacity onPress={() => setExpanded(true)}>
                <Text className="text-blue-600"> view all</Text>
              </TouchableOpacity>
            </Text>
          )}
        </Text> */}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={data.friendsOrders}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <BuyRequestItem item={item} />}
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
  );
};

export default BuyRequestScreen;