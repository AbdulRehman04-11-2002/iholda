import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator, Share as RNShare, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Api from '../../../services/Api'; // Adjust the path as needed
import { useSelector } from 'react-redux';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';

// Define the response type interfaces
interface UserDetail {
  _id: string;
  photo: string | null;
  username: string;
}

interface Product {
  _id: string;
  product: any; // This could be more specific based on your actual data
  color: string;
  size: string;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
}

interface JoinToSaveGroup {
  _id: string;
  creator: string;
  users: string[];
  product: Product;
  post: string;
  createdAt: string;
  updatedAt: string;
  userDetails: UserDetail[];
}

interface Join2SaveApiResponse {
  status: boolean;
  message: string;
  data: {
    joinToSave: JoinToSaveGroup[];
    pagination?: any;
  };
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

const CoBuyerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { groupId } = route.params || {};
  const { id: currentUserId } = useSelector(userCommonInformationSelector);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [groupData, setGroupData] = useState<JoinToSaveGroup | null>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ 
    days: 0, 
    hours: 0, 
    minutes: 0, 
    seconds: 0,
    expired: false
  });
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Function to get join2save details
  const getJoin2SaveDetails = async (joinToSaveId: string): Promise<Join2SaveApiResponse> => {
    return await Api.externalApi
      .url(`join-to-save/get-join-to-save-details/${joinToSaveId}`)
      .get()
      .json((result: any) => {
        return {
          status: result.status,
          message: result.msg,
          data: {
            joinToSave: result.data.joinToSave || [],
            pagination: result.data.pagination
          }
        };
      });
  };

  // Fetch join2save details using the groupId
  useEffect(() => {
    const fetchGroupDetails = async () => {
      try {
        setLoading(true);
        const response = await getJoin2SaveDetails(groupId);
        
        if (response.status && response.data && response.data.joinToSave && response.data.joinToSave.length > 0) {
          setGroupData(response.data.joinToSave[0]);
          
          // Calculate end date (7 days from creation)
          if (response.data.joinToSave[0].createdAt) {
            const startDate = new Date(response.data.joinToSave[0].createdAt);
            const expiryDate = new Date(startDate);
            expiryDate.setDate(expiryDate.getDate() + 7);
            setEndDate(expiryDate);
          }
        } else {
          setError('Invalid data format received from server');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch group details');
        Alert.alert('Error', 'Failed to load co-buyers information');
      } finally {
        setLoading(false);
      }
    };
    
    if (groupId) {
      fetchGroupDetails();
    }
  }, [groupId]);

  // Calculate remaining time
  const calculateTimeLeft = (endDate: Date): TimeLeft => {
    const now = new Date();
    const difference = endDate.getTime() - now.getTime();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      expired: false
    };
  };

  // Set up countdown timer
  useEffect(() => {
    if (!endDate) return;
    
    // Initial calculation
    setTimeLeft(calculateTimeLeft(endDate));
    
    // Update every second
    const timer = setInterval(() => {
      const updatedTimeLeft = calculateTimeLeft(endDate);
      setTimeLeft(updatedTimeLeft);
      
      if (updatedTimeLeft.expired) {
        clearInterval(timer);
      }
    }, 1000);
    
    // Cleanup on unmount
    return () => clearInterval(timer);
  }, [endDate]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleShareGroup = async () => {
    try {
      const result = await RNShare.share({
        message: 'Join our shopping group to save! Use this link to join our Join2Save group.',
        // You would normally have a deep link here that would take users directly to the group
        // url: `yourapp://join2save/${groupId}`
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share group');
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Join2Save',
      'Are you sure you want to cancel your participation?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              // Call the API to leave/cancel join2save
              const response = await Api.externalApi
                .url(`join-to-save/leave-joinToSave/${groupId}`)
                .post()
                .json();
                
              if (response.status) {
                Alert.alert('Success', 'Join to save cancelled successfully');
                navigation.goBack();
              } else {
                Alert.alert('Error', response.msg || 'Failed to leave the group');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to leave the group');
              console.error('Error leaving group:', error);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const formatNumber = (num: number): string => {
    return num < 10 ? `0${num}` : `${num}`;
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#10b981" />
      </SafeAreaView>
    );
  }

  if (error || !groupData) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-white">
        <Text className="text-red-500">Failed to load group information</Text>
        <TouchableOpacity 
          className="mt-4 p-3 bg-gray-200 rounded-lg"
          onPress={() => navigation.goBack()}
        >
          <Text>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Calculate placeholders for remaining slots
  const totalSlots = 5; // Assuming 5 slots per group
  const currentUsers = groupData.userDetails || [];
  const remainingSlots = Math.max(0, totalSlots - currentUsers.length);
  const placeholderCount = remainingSlots;

  // Get product information
  const product = groupData.product || {};
  const productName = product.product?.name || 'Product';
  const regularPrice = product.price || 0;
  const join2SavePrice = regularPrice / 2; // Assuming Join2Save price is half off
  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <TouchableOpacity className="mr-4" onPress={handleGoBack}>
          <View className="flex-row items-center">
            <Icon name="chevron-left" size={24} color="black" />
            <Text>Back</Text>
          </View>
        </TouchableOpacity>
        <Text className="text-lg font-bold">Join2Save</Text>
      </View>

      <ScrollView>
        {/* Co-Buyers List */}
        <View className="px-4 py-2">
            <View className='flex-row justify-between'>
          <Text className="text-gray-600 pl-2">Co-buyers {currentUsers.length}/{totalSlots}</Text>
          <Text className="text-gray-600 pr-2">Paid</Text>
          </View>
          {currentUsers.map((user) => (
            <View key={user._id} className="flex-row items-center my-2">
              <Image 
                source={{ uri: user.photo || 'https://i.pravatar.cc/150?img=1' }} 
                className="w-10 h-10 rounded-full mr-3" 
              />
              <Text className="flex-1">
                {user._id === currentUserId ? 'You' : `@${user.username}`}
              </Text>
              <Text className="font-bold">{join2SavePrice.toFixed(2)} CFA</Text>
            </View>
          ))}
        </View>

        {/* Placeholder for additional co-buyers */}
        <View className="px-4">
          {Array.from({ length: placeholderCount }).map((_, index) => (
            <View key={index} className="flex-row my-2">
              <View className="w-10 h-10 bg-gray-200 rounded-full mr-3" />
              <View className="flex-1">
                <View className="h-4 bg-gray-200 w-1/2 rounded" />
              </View>
            </View>
          ))}
        </View>

        <View className="px-4 pt-4 py-3">
        <Text className="text-gray-600 pr-2">Item price</Text>
        </View>
        {/* Item Details */}
        <View className="bg-green-100 p-4 mx-4 rounded-md">
          <View className="flex-row justify-between">
            <Text>{productName}</Text>
            <Text className="font-bold">{regularPrice.toFixed(2)} CFA</Text>
          </View>
        </View>

        {/* Join2Save Price */}
        <View className="bg-red-100 p-4">
          <View className="flex-row justify-between items-center">
            <Text>Join2Save price</Text>
            <Text className="font-bold text-lg">{join2SavePrice.toFixed(2)} CFA</Text>
          </View>
          <Text className="text-red-600">
            {remainingSlots > 0 
              ? `${remainingSlots} more ${remainingSlots === 1 ? 'person' : 'people'} left to get join2save price` 
              : 'Group is full! Join2Save price unlocked!'}
          </Text>
        </View>

        {/* Improved Timer */}
        <View className="p-4 border-t border-gray-200">
          {timeLeft.expired ? (
            <Text className="text-center text-red-600 font-bold">Expired</Text>
          ) : (
            <View>
              <Text className="text-center text-gray-600 mb-2">Time Remaining:</Text>
              <View className="flex-row justify-center items-center">
                <View className="items-center mx-2">
                  <Text className="text-2xl font-bold">{formatNumber(timeLeft.days)}</Text>
                  <Text className="text-xs text-gray-500">DAYS</Text>
                </View>
                <Text className="text-xl font-bold">:</Text>
                <View className="items-center mx-2">
                  <Text className="text-2xl font-bold">{formatNumber(timeLeft.hours)}</Text>
                  <Text className="text-xs text-gray-500">HOURS</Text>
                </View>
                <Text className="text-xl font-bold">:</Text>
                <View className="items-center mx-2">
                  <Text className="text-2xl font-bold">{formatNumber(timeLeft.minutes)}</Text>
                  <Text className="text-xs text-gray-500">MINS</Text>
                </View>
                <Text className="text-xl font-bold">:</Text>
                <View className="items-center mx-2">
                  <Text className="text-2xl font-bold">{formatNumber(timeLeft.seconds)}</Text>
                  <Text className="text-xs text-gray-500">SECS</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
          
      {/* Action Buttons */}
      <View className="flex-row p-4">
        <TouchableOpacity 
          className="flex-1 mr-2 p-3 border border-black rounded-full"
          onPress={handleCancel}
        >
          <Text className="text-center text-black font-bold">{groupData?.creator === currentUserId ? 'Cancel Join2Save' : 'Leave Join2Save'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="flex-1 ml-2 p-3 bg-black rounded-full"
          onPress={handleShareGroup}
        >
          <Text className="text-center text-white">Share</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CoBuyerScreen;