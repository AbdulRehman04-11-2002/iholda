import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { productsApi } from '../../../api/products/products.api';
import { toast } from 'sonner-native';
import { getApiErrorMessage } from '../../../api/client/error';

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
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedVariant, shopId } = (route.params as any) || {};
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response: any = await productsApi.getJoin2SaveForVariant(selectedVariant);
      console.log(response, 'response');

      // Check the correct response structure: response.data.joinToSave (array)
      if (response.status && response.data && response.data.joinToSave) {
        const joinToSaveGroups = response.data.joinToSave;
        
        // Filter out groups where creator is null (those should show modal instead)
        const availableGroups = joinToSaveGroups.filter((group: any) => group.creator !== null);
        
        if (availableGroups.length === 0) {
          setGroups([]);
          return;
        }

        // Parse condition to get total slots needed (e.g., "2p" -> 2)
        const parsePeopleCount = (conditionStr: string): number => {
          const match = conditionStr?.match(/(\d+)/);
          return match ? parseInt(match[1], 10) : 2;
        };

        const groupsData = availableGroups.map((group: any) => {
          const users = group.users || [];
          const condition = group.product?.discount?.condition || '2p';
          const totalSlots = parsePeopleCount(condition);
          
          return {
            id: group._id,
            profiles: users.length,
            totalSlots: totalSlots,
            profileUrls: users.map((user: any) =>
              user.photo ? { uri: user.photo } : { uri: 'https://i.pravatar.cc/150?img=1' }
            ),
            usernames: users.map((user: any) => user.userName || user.email || 'User'),
            userIds: users.map((user: any) => user._id)
          };
        });
        
        setGroups(groupsData);
      } else {
        setGroups([]);
      }
    } catch (error) {
      console.error('Fetch groups error:', error);
      toast.error(getApiErrorMessage(error));
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedVariant) {
      fetchGroups();
    }
  }, [selectedVariant]);

  const handleJoinGroup = async (groupId: string, shopId: string) => {
    try {
      setLoading(true);
      const response: any = await productsApi.joinToSaveGroup(groupId, shopId);
      
      if (response.status) {
        // Successfully joined the group
        toast.success('You have successfully joined the group!');
        // Refresh the groups list
        await fetchGroups();
        // Navigate to the group view
        (navigation as any).navigate('CoBuyersScreen', { groupId });
      } else {
        // Failed to join
        toast.error(
          typeof response?.message === 'string' && response.message.trim().length
            ? response.message
            : 'Failed to join the group'
        );
      }
    } catch (error) {
      console.error('Join group error:', error);
      toast.error(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleViewGroup = (groupId: string) => {
    (navigation as any).navigate('CoBuyersScreen', { groupId });
  };

  const handleGoBack = () => {
    navigation.goBack();
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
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
          {groups.map((group) => (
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
  );
};

export default Join2SaveGroupScreen;
