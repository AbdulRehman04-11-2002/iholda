import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Share as RNShare,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import {
  useJoinToSaveDetailsQuery,
  useProductDetailQuery,
} from '../../../services/products/products.query';
import { productsKeys } from '../../../services/products/products.keys';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import AppModal from '../../../components/AppModal';
import { useLeaveJoinToSaveMutation } from '../../../services/products/products.mutation';
import Screen from '../../../components/Screen';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';
import MoneyText from '../../../components/price/MoneyText';
import { createJoin2SaveShareMessage } from '../../../utils/deepLinks';

// Define the response type interfaces
interface UserDetail {
  _id: string;
  photo: string | null;
  userName: string;
}

interface Product {
  _id: string;
  product: any;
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
  creator: string | null;
  users: string[];
  product: string | any; // Can be string ID or product object
  productDetails?: Product; // May not exist in response
  post?: string;
  createdAt: string;
  updatedAt: string;
  userDetails: UserDetail[];
  discount?: {
    condition: string;
    discount: number;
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
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { groupId } = (route.params as any) || {};
  const { id: currentUserId } = useSelector(userCommonInformationSelector);
  const queryClient = useQueryClient();
  const leaveJoinToSaveMutation = useLeaveJoinToSaveMutation();

  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });
  const [cancelModalVisible, setCancelModalVisible] = useState(false);

  const {
    data: join2SaveResponse,
    error: groupError,
    isLoading: isGroupLoading,
  } = useJoinToSaveDetailsQuery({
    joinToSaveId: groupId,
    enabled: !!groupId,
  });

  const groupData: JoinToSaveGroup | null = useMemo(
    () => join2SaveResponse?.data?.joinToSave?.[0] ?? null,
    [join2SaveResponse]
  );

  const productId = typeof groupData?.product === 'string' ? groupData.product : undefined;
  const { data: productDetailsData, isLoading: isProductLoading } = useProductDetailQuery({
    productId,
    enabled: !!productId,
  });

  const productData: any = useMemo(() => {
    if (typeof groupData?.product === 'object') {
      return {
        product: groupData.product,
        variants: [],
        join2save: groupData.product?.discount,
      };
    }
    return productDetailsData;
  }, [groupData, productDetailsData]);

  const product =
    productData?.product ||
    groupData?.productDetails ||
    (typeof groupData?.product === 'object' ? groupData.product : null);
  const productName = product?.name || 'Product';

  useEffect(() => {
    if (groupError) {
      toast.error(getApiErrorMessage(groupError));
    }
  }, [groupError]);

  const endDate = useMemo(() => {
    if (!groupData?.createdAt) {
      return null;
    }

    const startDate = new Date(groupData.createdAt);
    const expiryDate = new Date(startDate);
    expiryDate.setDate(expiryDate.getDate() + 7);
    return expiryDate;
  }, [groupData?.createdAt]);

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
      expired: false,
    };
  };

  useEffect(() => {
    if (!endDate) return;

    setTimeLeft(calculateTimeLeft(endDate));

    const timer = setInterval(() => {
      const updatedTimeLeft = calculateTimeLeft(endDate);
      setTimeLeft(updatedTimeLeft);

      if (updatedTimeLeft.expired) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleShareGroup = async () => {
    if (!groupId) {
      toast.error('Join2Save group ID is missing');
      return;
    }

    try {
      await RNShare.share({
        message: createJoin2SaveShareMessage({
          groupId,
          productName,
        }),
      });
    } catch (error: any) {
      // react-native-share throws error on cancel, so check if it's an actual error
      if (error?.message && !error.message.includes('User did not share')) {
        console.error('Share group error:', error);
        toast.error('Failed to share group');
      }
    }
  };

  const handleCancel = () => {
    setCancelModalVisible(true);
  };

  const formatTimeLeft = (): string => {
    if (!timeLeft || timeLeft.expired) return 'Expired';
    return `${timeLeft.days}d : ${timeLeft.hours}h : ${timeLeft.minutes}m`;
  };

  const isLoading =
    isGroupLoading ||
    (typeof groupData?.product === 'string' && isProductLoading) ||
    leaveJoinToSaveMutation.isPending;
  const hasInvalidGroupData = !!groupId && !isGroupLoading && !groupData;
  const hasError = !!groupError || hasInvalidGroupData;

  if (isLoading) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </Screen>
    );
  }

  if (hasError || !groupData) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white">
          <Text className="text-red-500">Failed to load group information</Text>
          <TouchableOpacity
            className="mt-4 p-3 bg-gray-200 rounded-lg"
            onPress={() => navigation.goBack()}
          >
            <Text>Go Back</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  // Parse condition to get total slots (e.g., "2p" -> 2)
  const parsePeopleCount = (conditionStr: string | undefined): number => {
    if (!conditionStr) return 2; // Default to 2
    const match = conditionStr.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 2;
  };

  // Get discount condition from group data or product data
  const discountCondition =
    groupData?.discount?.condition ||
    productData?.join2save?.condition ||
    (typeof groupData?.product === 'object' && groupData?.product?.discount?.condition) ||
    '2p';

  const totalSlots = parsePeopleCount(discountCondition);
  const currentUsers = groupData?.userDetails || [];
  const remainingSlots = Math.max(0, totalSlots - currentUsers.length);
  const placeholderCount = remainingSlots;

  // Get price from variant if available, otherwise from product
  const selectedVariant = productData?.variants?.[0];
  const regularPrice = selectedVariant?.price || product?.price || 0;

  // Calculate discount price (50% off or use discount percentage)
  const discountPercentage =
    groupData?.discount?.discount || productData?.join2save?.discount || 50;
  const join2SavePrice = regularPrice * (1 - discountPercentage / 100);

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center p-4 border-b border-gray-200">
          <TouchableOpacity onPress={handleGoBack}>
            <View className="flex-row items-center">
              <Icon name="chevron-left" size={24} color="black" />
              <Text>Back</Text>
            </View>
          </TouchableOpacity>
          <Text className="text-lg font-bold mx-auto">Join2save</Text>
        </View>

        <ScrollView>
          {/* Co-buyers Section */}
          <View className="px-4 py-2">
            <View className="flex-row justify-between mb-2 px-4">
              <Text className="text-gray-600 ">
                Co-buyers {currentUsers.length}/{totalSlots}
              </Text>
              <Text className="text-gray-600">Paid</Text>
            </View>

            {/* User list */}
            {currentUsers.map(user => (
              <View
                key={user._id}
                className="flex-row items-center bg-gray-100 p-3 mb-2 rounded-lg"
              >
                <View style={{ marginRight: 12 }}>
                  <CustomProfileAvatar
                    photo={user.photo}
                    userName={user.userName}
                    size={40}
                    redirectToProfile={false}
                    extraStyles={{ borderRadius: 9999 }}
                  />
                </View>
                <Text className="flex-1 font-medium">
                  {user._id === currentUserId ? 'You' : `@${user.userName}`}
                </Text>
                <MoneyText amount={join2SavePrice} sourceCurrency="USD" className="font-bold" />
              </View>
            ))}

            {/* Placeholder slots */}
            {Array.from({ length: placeholderCount }).map((_, index) => (
              <View
                key={`placeholder-${index}`}
                className="flex-row items-center bg-gray-100 p-3 mb-2 rounded-lg"
              >
                <View className="w-10 h-10 bg-gray-200 rounded-full mr-3" />
                <View className="flex-1">
                  <View className="h-4 bg-gray-200 w-1/2 rounded" />
                </View>
                <View className="h-4 bg-gray-200 w-16 rounded" />
              </View>
            ))}
          </View>

          {/* Item price */}
          <View className="px-6 pt-4 mb-1">
            <Text className="text-gray-600">Item price</Text>
          </View>

          {/* Product details */}
          <View className="mx-4 mb-4">
            <View className="flex-row items-center bg-green-100 px-4 py-2 rounded-lg">
              <Image
                source={{
                  uri:
                    selectedVariant?.image?.[0] ||
                    (typeof product === 'object' && product?.image?.[0]) ||
                    'https://via.placeholder.com/60',
                }}
                className="w-12 h-12 mr-3 rounded"
              />
              <Text className="flex-1">{productName || 'Product'}</Text>
              <MoneyText amount={regularPrice} sourceCurrency="USD" className="font-bold" />
            </View>
          </View>

          <View className="h-1 bg-gray-100 my-1" />
          {/* Join2Save price */}

          <View className="flex-row justify-between items-center px-6 my-1">
            <Text>Join2save price</Text>
            <View className="flex-row justify-center items-center">
              <MoneyText
                amount={join2SavePrice}
                sourceCurrency="USD"
                className="font-bold text-[#FF0000]"
              />
              <Image source={require('../../../../assets/images/lock.jpg')} />
            </View>
          </View>
          <View className="bg-red-100 items-center justify-center h-6 my-2">
            <Text className="text-black ">
              {remainingSlots > 0
                ? `${remainingSlots} more ${
                    remainingSlots === 1 ? 'person' : 'people'
                  } left to get join2save price`
                : 'Group is full! Join2Save price unlocked!'}
            </Text>
          </View>

          {/* Time left */}
          <View className="px-6 ">
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-600">Time left</Text>
              <Text className="font-semibold">{formatTimeLeft()}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View className="flex-row p-4 px-8 mb-4">
          <TouchableOpacity
            className="flex-1 mr-2 p-2 border border-gray-100 rounded-full"
            onPress={handleCancel}
          >
            <Text className="text-center text-black font-bold">Cancel Join2Save</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 ml-2 p-2 bg-black rounded-full"
            onPress={handleShareGroup}
          >
            <Text className="text-center text-white font-bold">Share</Text>
          </TouchableOpacity>
        </View>

        <AppModal
          visible={cancelModalVisible}
          setVisible={setCancelModalVisible}
          btn1Txt="No"
          btn2Txt="Yes"
          text="Are you sure you want to cancel your participation?"
          onPressBtn1={() => setCancelModalVisible(false)}
          onPressBtn2={async () => {
            setCancelModalVisible(false);
            if (!groupId) {
              toast.error('Join2Save group ID is missing');
              return;
            }
            leaveJoinToSaveMutation.mutate(groupId, {
              onSuccess: (response: any) => {
                if (response?.status) {
                  queryClient.invalidateQueries({
                    queryKey: productsKeys.joinToSaveDetails(groupId),
                  });
                  toast.success('Join2Save cancelled successfully');
                  navigation.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'BottomTabs',
                        params: {
                          screen: 'FeedMomentsSearch',
                          params: {
                            type: 'shopping',
                            initialTab: 'shopping',
                          },
                        },
                      },
                    ],
                  });
                  return;
                }

                toast.error(
                  typeof response?.msg === 'string' && response.msg.trim().length
                    ? response.msg
                    : 'Failed to leave the group'
                );
              },
              onError: error => {
                toast.error(getApiErrorMessage(error));
                return;
              },
            });
          }}
        />
      </View>
    </Screen>
  );
};

export default CoBuyerScreen;
