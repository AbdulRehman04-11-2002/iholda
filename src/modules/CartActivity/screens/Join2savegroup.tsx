import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { userCommonInformationSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const Join2SaveGroupScreen = () => {
  const { id} = useSelector(userCommonInformationSelector);
  const navigation = useNavigation();
  const route = useRoute();
  const { selectedVariant, shopId, join2Save } = route.params || {};
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (join2Save && join2Save.joinToSave) {
      // Process the join2Save data
      const groupsData = join2Save.joinToSave.map(group => {
        return {
          id: group._id,
          profiles: group.userDetails.length,
          // Assuming a fixed total of 5 slots per group - adjust this if needed
          totalSlots: 5,
          profileUrls: group.userDetails.map(user => 
            user.photo ? { uri: user.photo } : { uri: 'https://i.pravatar.cc/150?img=1' }
          ),
          usernames: group.userDetails.map(user => user.username),
          userId: group.userDetails.map(user => user._id)
        };
      });
      
      setGroups(groupsData);
    }
  }, [join2Save]);
  const handleJoinGroup = (groupId) => {
    console.log(groupId, selectedVariant, shopId, 'data passing')
    navigation.navigate("CoBuyersScreen", { groupId });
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
          <View className='flex-row items-center'>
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

      {groups.length === 0 ? (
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
              <Text className="flex-1">{group.profiles}/{group.totalSlots}</Text>
              <TouchableOpacity 
                onPress={() => handleJoinGroup(group?.id)}
                className="bg-green-600 px-4 py-2 rounded-lg"
              >
                <Text className="text-white">{group?.userId.includes(id) ? 'View' : 'Join'}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default Join2SaveGroupScreen;