import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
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
import { useInfiniteQuery } from 'react-query';
import Api from '../../../services/Api';

const FriendSelectScreen = () => {
  const { id, avatar } = useSelector(userCommonInformationSelector);
  const [selectedUserId, setSelectedUserId] = useState(id);   
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation();
  const abortController = new AbortController();
  
  // IMPORTANT: Move useFocusEffect to the top with other hooks
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        // Fixed the typo: firendId -> friendId
        const friendId = selectedUserId;
        navigation.navigate('CheckoutScreen', { friendId });
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => {
        BackHandler.removeEventListener('hardwareBackPress', handleBackPress);
      };
    }, [navigation, selectedUserId])
  );
  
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

  // Fetch following users data using useInfiniteQuery
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch
  } = useInfiniteQuery(
    ['followingList'],
    async ({ pageParam = 1 }) => {
      const url = Api.baseUrl + `social/following-list?page=${pageParam}&limit=10`;
      const response = await getData(url, abortController.signal);
      return {
        data: response.data.users,
        pagination: response.data.pagination,
        nextPage: response.data.pagination.hasNextPage ? pageParam + 1 : undefined
      };
    },
    {
      getNextPageParam: (lastPage) => lastPage.nextPage,
      onError: (error) => {
        console.error('Error fetching following list:', error);
      }
    }
  );

  // Handle selecting a user
  const handleSelectUser = (userId) => {
    setSelectedUserId(userId);
  };

  // Flatten all pages data
  const followingUsers = data?.pages.flatMap(page => page.data) || [];
  
  // Filter users based on search query
  const filteredUsers = searchQuery ? 
    followingUsers.filter(user => 
      user.fullname.toLowerCase().includes(searchQuery.toLowerCase())
    ) : 
    followingUsers;
  
  // Combine current user with following users for the list
  const allUsers = [
    { 
      _id: id, 
      fullname: 'Me', 
      photo: avatar || 'https://i.pravatar.cc/100?img=1' 
    },
    ...filteredUsers
  ];

  // Render a user item
  const renderUserItem = ({ item }) => (
    <TouchableOpacity 
      className="flex-row items-center justify-between px-4 py-2"
      onPress={() => handleSelectUser(item._id)}
    >
      <View className="flex-row items-center">
        <Image 
          source={{ uri: item.photo || 'https://i.pravatar.cc/100?img=1' }} 
          className="w-10 h-10 rounded-full mr-3" 
        />
        <Text className="text-base font-medium">{item.fullname}</Text>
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

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-200 flex-row items-center w-full">
        <TouchableOpacity onPress={() => {
          const friendId = selectedUserId;
          navigation.navigate('CheckoutScreen', { friendId });
        }} className="pr-4 flex-row items-center absolute left-4 z-10">
          <ArrowLeft size={28} name="chevron-left" />
          <Text className='text-black text-[17px] mb-[1px] -ml-1'>Back</Text>
        </TouchableOpacity>
        <Text className="text-[18px] font-medium flex-1 text-center">Select Friend</Text>
      </View>
      
      {isLoading ? (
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
              placeholder="Search user"
              placeholderTextColor="#999"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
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
        </>
      )}
    </SafeAreaView>
  );
};

export default FriendSelectScreen;