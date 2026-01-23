import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, SafeAreaView, StatusBar } from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { useInfiniteQuery } from '@tanstack/react-query';
import { SPACING } from '../../../utils/constants';
import Api from '../../../services/Api';
import { setSelectedUserId, setSelectedUser } from '../../../store/shopping/checkoutslice';
import { userCommonInformationSelector, userSelector } from '../../../store/auth/userSelectors';
import { RootState } from '../../../store/store';
import { BackHandler } from 'react-native';

const DeliveryTo = ({route}) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {productId} = route?.params
  // Get user data from Redux store
  const { id, avatar } = useSelector(userCommonInformationSelector);
  const { user } = useSelector(userSelector);
  const savedSelectedUserId = useSelector((state: RootState) => state.checkout.selectedUserId);
  const savedSelectedUser = useSelector((state: RootState) => state.checkout.selectedUser);
  
  // Local state
  const [localSelectedUserId, setLocalSelectedUserId] = useState(null); // Initialize as null
  const [localSelectedUser, setLocalSelectedUser] = useState(null); // Initialize as null
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  
  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchQuery]);
  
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
  
  // Create a new abort controller for each query
  const getAbortController = useCallback(() => new AbortController(), []);
  
  // Fetch following users data using useInfiniteQuery
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isFetching
  } = useInfiniteQuery({
    queryKey: ['followingList', debouncedSearchQuery],
    queryFn: async ({ pageParam = 1, queryKey }: any) => {
      const [_, search] = queryKey;
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : '';
      const url = Api.baseUrl + `social/following-list?page=${pageParam}&limit=10${searchParam}`;
      
      const controller = getAbortController();
      try {
        const response = await getData(url, controller.signal);
        return {
          data: response.data.users,
          pagination: response.data.pagination,
          nextPage: response.data.pagination.hasNextPage ? pageParam + 1 : undefined
        };
      } catch (error) {
        if (error.name === 'AbortError') {
          console.log('Request was aborted');
        }
        throw error;
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => lastPage.nextPage,
      onError: (error) => {
        console.error('Error fetching following list:', error);
      },
      refetchOnWindowFocus: false,
      keepPreviousData: false
    }
  );

  // Refetch when search query changes
  useEffect(() => {
    refetch();
  }, [debouncedSearchQuery, refetch]);

  // Handle back button press
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        navigation.navigate('ProductDetailsModal', {
          localSelectedUser: localSelectedUser || null,
          productId: productId
        });
        return true;
      };

      // Add event listener for hardware back button
      const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

      // Clean up event listener on unmount
      return () => {
        backHandler.remove();
      };
    }, [navigation, localSelectedUserId, localSelectedUser, dispatch])
  );

  // Handle selecting a user
  const handleSelectUser = (user) => {
    setLocalSelectedUserId(user._id);
    setLocalSelectedUser(user);
  };

  // Handle confirming selection and navigate back
  const handleConfirmSelection = () => {
    navigation.navigate('ProductDetailsModal', {
      localSelectedUser: localSelectedUser || null,
      productId:productId
    });
  };

  // Flatten all pages data
  const followingUsers = data?.pages.flatMap(page => page.data) || [];
  
  // Combine current user with following users for the list
  const allUsers = [
    { 
      _id: id, 
      userName: 'Me', 
      photo: avatar || 'https://i.pravatar.cc/100?img=1' 
    },
    ...followingUsers
  ];

  // Render a user item
  const renderItem = ({ item }) => {
    const isSelected = localSelectedUserId === item._id;
    
    return (
      <TouchableOpacity
        onPress={() => handleSelectUser(item)}
        className={`flex-row py-3 rounded-lg mt-2 items-center justify-between px-4 ${
          isSelected && 'bg-[#F8F8F8]'
        }`}>
        <View className="flex-row items-center">
          <Image
            source={{ uri: item.photo || 'https://i.pravatar.cc/100?img=1' }}
            className="h-10 w-10 rounded-full"
            resizeMode="cover"
          />
          <Text className="text-[#000] font-medium text-[15px] ml-3">{item.userName}</Text>
        </View>
        <TouchableOpacity
          onPress={() => handleSelectUser(item)}
          className={`px-3 py-1 rounded-full ${
            isSelected ? 'bg-[#30C04F]' : 'bg-white border border-gray-300'
          }`}
        >
          <Text 
            className={`${isSelected ? 'text-white' : 'text-gray-600'} text-xs font-medium`}
          >
            {isSelected ? 'SELECTED' : 'SELECT'}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  // Empty list component
  const renderEmptyList = () => (
    <View className="flex-1 justify-center items-center py-10">
      {isFetching ? (
        <ActivityIndicator size="large" color="#FF04F2" />
      ) : (
        <>
          <Text className="text-gray-500 text-lg">No users found</Text>
          {debouncedSearchQuery ? (
            <Text className="text-gray-400 mt-2">Try a different search term</Text>
          ) : null}
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      <View className="bg-white py-5 w-full rounded-t-3xl h-full">
        {/* Header */}
        <View className="flex-row justify-between items-center mx-4 mb-2">
          <TouchableOpacity onPress={handleConfirmSelection}>
            <View className="flex-row items-center content-center">
              <AntDesign name="left" size={20} color="black" />
              <Text className="text-black ml-1">Back</Text>
            </View>
          </TouchableOpacity>
          <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
            Delivery to
          </Text>
          <View className="px-3" />
        </View>

        <View className="my-4 h-[1px] bg-gray-300" />
        
        {/* Search Bar */}
        <View className="mx-4 mb-2">
          <TextInput
            placeholder="Search user"
            className="text-base text-black bg-[#f3f2f2] px-4 h-10 rounded-3xl"
            placeholderTextColor="gray"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {isFetching && debouncedSearchQuery && !isLoading && (
            <View className="absolute right-4 top-2">
              <ActivityIndicator size="small" color="#FF04F2" />
            </View>
          )}
        </View>
        
        {/* User List */}
        {isLoading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#FF04F2" />
          </View>
        ) : (
          <FlatList
            data={allUsers}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.5}
            ListEmptyComponent={renderEmptyList}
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
        )}
        
        {/* Confirm Button */}
        <View className="p-4 border-t border-gray-200">
          <TouchableOpacity 
            onPress={handleConfirmSelection}
            className="bg-red-500 p-4 rounded-full"
          >
            <Text className="text-white text-center font-bold">
              Confirm Selection
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default DeliveryTo;