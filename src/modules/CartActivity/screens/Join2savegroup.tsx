import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import Api from '../../../services/Api';

const Join2SaveGroupScreen = () => {
  const { id: currentUserId } = useSelector(userCommonInformationSelector);
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedVariant, shopId } = route.params || {};
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await Api.externalApi
        .url(`join-to-save?productId=${selectedVariant}`)
        .get()
        .json();
        console.log(response.data.joinToSave, 'response')

      if (response.status && response.data && response.data.joinToSave) {
        const groupsData = response.data.joinToSave.map(group => ({
          id: group._id,
          profiles: group.userDetails.length,
          totalSlots: 5,
          profileUrls: group.userDetails.map(user =>
            user.photo ? { uri: user.photo } : { uri: 'https://i.pravatar.cc/150?img=1' }
          ),
          usernames: group.userDetails.map(user => user.userName),
          userIds: group.userDetails.map(user => user._id)
        }));
        setGroups(groupsData);
      } else {
        setGroups([]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch groups.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedVariant) {
      fetchGroups();
    }
  }, [selectedVariant]);

  const handleJoinGroup = async (groupId, shopId) => {
    try {
      setLoading(true);
      const response = await Api.joinToSaveGroup(groupId, shopId);
      
      if (response.status) {
        // Successfully joined the group
        Alert.alert('Success', 'You have successfully joined the group!');
        // Refresh the groups list
        await fetchGroups();
        // Navigate to the group view
        navigation.navigate('CoBuyersScreen', { groupId });
      } else {
        // Failed to join
        Alert.alert('Error', response.message || 'Failed to join the group');
      }
    } catch (error) {
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      console.error('Join group error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewGroup = (groupId) => {
    navigation.navigate('CoBuyersScreen', { groupId });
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
