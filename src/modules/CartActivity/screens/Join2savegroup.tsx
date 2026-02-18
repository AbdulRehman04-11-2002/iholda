import React, { useEffect, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { productsKeys } from '../../../services/products/products.keys';
import { useJoinToSaveGroupsForVariantQuery } from '../../../services/products/products.query';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../services/client/error';
import { useJoinToSaveGroupMutation } from '../../../services/products/products.mutation';
import Screen from '../../../components/Screen';

interface Group {
  id: string;
  profiles: number;
  totalSlots: number;
  profileUrls: Array<{ uri: string }>;
  usernames: string[];
  userIds: string[];
}

const Join2SaveGroupScreen = () => {
  const { id: currentUserId } = useSelector(userCommonInformationSelector);
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { selectedVariant, shopId } = (route.params as any) || {};
  const queryClient = useQueryClient();
  const joinToSaveMutation = useJoinToSaveGroupMutation();

  const {
    data: joinToSaveResponse,
    error: groupsError,
    isLoading,
  } = useJoinToSaveGroupsForVariantQuery({
    variantId: selectedVariant,
    enabled: !!selectedVariant,
  });

  const groups = useMemo<Group[]>(() => {
    const joinToSaveGroups = joinToSaveResponse?.data?.joinToSave || [];
    const availableGroups = joinToSaveGroups.filter((group: any) => group.creator !== null);

    const parsePeopleCount = (conditionStr: string): number => {
      const match = conditionStr?.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : 2;
    };

    return availableGroups.map((group: any) => {
      const users = group.users || [];
      const condition = group.product?.discount?.condition || '2p';
      const totalSlots = parsePeopleCount(condition);

      return {
        id: group._id,
        profiles: users.length,
        totalSlots,
        profileUrls: users.map((user: any) =>
          user.photo ? { uri: user.photo } : { uri: 'https://i.pravatar.cc/150?img=1' }
        ),
        usernames: users.map((user: any) => user.userName || user.email || 'User'),
        userIds: users.map((user: any) => user._id),
      };
    });
  }, [joinToSaveResponse]);

  useEffect(() => {
    if (groupsError) {
      toast.error(getApiErrorMessage(groupsError));
    }
  }, [groupsError]);

  const handleJoinGroup = (groupId: string, shopId: string) => {
    if (!shopId) {
      toast.error('Shop ID is missing');
      return;
    }

    joinToSaveMutation.mutate(
      { joinToSaveId: groupId, shopId },
      {
        onSuccess: (response: any) => {
          if (response?.status) {
            queryClient.invalidateQueries({
              queryKey: productsKeys.joinToSaveVariant(selectedVariant),
            });
            toast.success('You have successfully joined the group!');
            navigation.navigate('CoBuyersScreen', { groupId });
            return;
          }

          toast.error(
            typeof response?.message === 'string' && response.message.trim().length
              ? response.message
              : 'Failed to join the group'
          );
        },
        onError: error => {
          toast.error(getApiErrorMessage(error));
        },
      }
    );
  };

  const handleViewGroup = (groupId: string) => {
    navigation.navigate('CoBuyersScreen', { groupId });
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  if (isLoading || joinToSaveMutation.isPending) {
    return (
      <Screen background="white" statusBarStyle="dark-content">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen background="white" statusBarStyle="dark-content">
      <View className="flex-1 bg-white p-3">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity className="absolute left-0 z-10" onPress={handleGoBack}>
            <View className="flex-row items-center">
              <Icon name="chevron-left" size={30} color="black" />
              <Text>Back</Text>
            </View>
          </TouchableOpacity>
          <View className="flex-1 items-center">
            <Text className="text-xl font-bold">Join2Save</Text>
          </View>
        </View>

        <View className="flex-row mb-4 mx-4">
          <Text className="text-lg">Groups</Text>
          <View className="flex-1" />
          <Text className="text-lg text-gray-500">Action</Text>
        </View>

        {groups?.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <Text className="text-lg text-gray-500">No groups available</Text>
          </View>
        ) : (
          <ScrollView>
            {groups.map(group => (
              <View
                key={group.id}
                className="flex-row items-center bg-green-100 rounded-lg px-2 p-3 mb-4"
              >
                <View className="flex-row mr-4">
                  {group.profileUrls.map((photo, idx) => (
                    <Image
                      key={idx}
                      source={photo}
                      className="w-10 h-10 rounded-full -ml-2"
                      style={{ borderWidth: 2, borderColor: 'white' }}
                    />
                  ))}
                </View>
                <Text className="flex-1">
                  {group?.profiles}/{group?.totalSlots}
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    group?.userIds?.includes(currentUserId)
                      ? handleViewGroup(group.id)
                      : handleJoinGroup(group.id, shopId)
                  }
                  className="bg-green-600 px-4 py-2 rounded-lg"
                >
                  <Text className="text-white">
                    {group?.userIds?.includes(currentUserId) ? 'View' : 'Join'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </Screen>
  );
};

export default Join2SaveGroupScreen;
