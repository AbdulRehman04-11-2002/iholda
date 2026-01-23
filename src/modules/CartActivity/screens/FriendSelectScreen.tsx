import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  BackHandler
} from 'react-native';
import ArrowLeft from 'react-native-vector-icons/MaterialIcons';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';
import { useInfiniteQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';

const FriendSelectScreen = () => {
  const { id, avatar } = useSelector(userCommonInformationSelector);
  const [selectedUserId, setSelectedUserId] = useState(id);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const navigation = useNavigation();
  
  // Debounce search query to avoid too many API calls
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
  
  // Handle navigation back
  const handleNavigateBack = useCallback(() => {
    navigation.navigate('CheckoutScreen', { friendId: selectedUserId, friendData: selectedUser });
    return true;
  }, [navigation, selectedUserId, selectedUser]);
  
  // Set up back button handler
  useFocusEffect(
    useCallback(() => {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', handleNavigateBack);
      return () => {
        backHandler.remove();
      };
    }, [handleNavigateBack])
  );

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
      // Include search parameter in the API call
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
      // Reset when search query changes
      refetchOnWindowFocus: false,
      keepPreviousData: false
    }
  );

  // Refetch when search query changes
  useEffect(() => {
    refetch();
  }, [debouncedSearchQuery, refetch]);

  // Handle selecting a user
  const handleSelectUser = (user) => {
    setSelectedUserId(user._id);
    setSelectedUser(user);
  };

  // Handle confirming selection
  const handleConfirmSelection = () => {
    handleNavigateBack();
  };

  // Flatten all pages data
  const followingUsers = data?.pages.flatMap(page => page.data) || [];
  
  // Create a user object for myself
  const myUserData = { 
    _id: id, 
    userName: 'Me', 
    photo: avatar || 'https://i.pravatar.cc/100?img=1' 
  };
  
  // Set initial selected user to myself if not set
  useEffect(() => {
    if (!selectedUser && id) {
      setSelectedUser(myUserData);
    }
  }, [id]);
  
  // Combine current user with following users for the list
  const allUsers = [myUserData, ...followingUsers];

  // Render a user item
  const renderUserItem = ({ item }) => (
    <TouchableOpacity 
      className="flex-row items-center justify-between px-4 py-2"
      onPress={() => handleSelectUser(item)}
    >
      <View className="flex-row items-center">
        <Image 
          source={{ uri: item.photo || 'https://i.pravatar.cc/100?img=1' }} 
          className="w-10 h-10 rounded-full mr-3" 
        />
        <Text className="text-base font-medium">{item?.userName}</Text>
      </View>
      
      {selectedUserId === item._id ? (
        <View className="bg-green-600 px-3 py-1 rounded-full">
          <Text className="text-white text-xs font-medium">SELECTED</Text>
        </View>
      ) : (
        <View className="border border-gray-300 px-4 py-1 rounded-full">
          <Text className="text-gray-600 text-xs font-medium">SELECT</Text>
        </View>
      )}
    </TouchableOpacity>
  );
  
  // Empty list component
  const renderEmptyList = () => (
    <View className="flex-1 justify-center items-center py-10">
      {isFetching ? (
        <ActivityIndicator size="large" color="#FF04F2" />
      ) : (
        <>
          <Text className="text-gray-500 text-lg">No friends found</Text>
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
      
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full">
        <TouchableOpacity 
          onPress={handleNavigateBack}
          className="pr-4 flex-row items-center absolute left-4 z-10"
        >
          <ArrowLeft size={28} name="chevron-left" />
          <Text className="text-black text-[17px] mb-[1px] -ml-1">Back</Text>
        </TouchableOpacity>
        <Text className="text-[18px] font-medium flex-1 text-center">Select Friend</Text>
      </View>
      
      {isLoading && !isFetchingNextPage && !debouncedSearchQuery ? (
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#FF04F2" />
        </View>
      ) : isError ? (
        <View className="flex-1 justify-center items-center bg-white">
          <Text className="text-red-500">Failed to load friends list</Text>
          <TouchableOpacity 
            className="mt-4 px-4 py-2 bg-gray-200 rounded-full"
            onPress={() => refetch()}
          >
            <Text>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Search Bar */}
          <View className="px-8 py-3">
            <TextInput
              className="bg-gray-100 rounded-full px-4 py-2 text-base"
              placeholder="Search friend"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {isFetching && debouncedSearchQuery && (
              <View className="absolute right-12 top-5">
                <ActivityIndicator size="small" color="#FF04F2" />
              </View>
            )}
          </View>
          
          {/* User List */}
          <FlatList
            data={allUsers}
            keyExtractor={(item) => item._id}
            renderItem={renderUserItem}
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
        </>
      )}
    </SafeAreaView>
  );
};

export default FriendSelectScreen;