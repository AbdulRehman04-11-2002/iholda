import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import { useToggleFollowUserMutation } from '../../../../api/profile/profile.mutation';

export default function UserItem({
  onPress,
  mediaId,
  userName,
  metPeopleCount,
  searchResult,
  setSearchResult,
  user,
  isFollowed,
  _id,
  index,
  refetch,
}: any) {
  const toggleFollowMutation = useToggleFollowUserMutation();

  const followUnfollowUser = async (userId: string, isFollowed: boolean, index: number) => {
    try {
      console.log(userId, 'userId');
      await toggleFollowMutation.mutateAsync({ userId, followed: isFollowed });
  
      // Create a deep copy of the search results array
      const updatedResults = [...searchResult];
      
      // Find the user in the array
      const userIndex = updatedResults.findIndex((d: any) => d._id === userId);
      
      if (userIndex !== -1) {
        // Update the isFollowed state to reflect the new state
        updatedResults[userIndex] = { 
          ...updatedResults[userIndex], 
          isFollowed: !isFollowed 
        };
        
        // Update state with the modified array
        setSearchResult(updatedResults);
      }
      
      // If we need to refresh the data completely
      refetch();
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };
  return (
    <TouchableOpacity onPress={onPress} className="p-2 flex-row items-center px-4 w-full">
      <Image
        source={{
          uri: mediaId
            ? getImageLink(mediaId)
            : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQg23bqTJ8NSFQ6vjY81zv-2Av8fZY6Zls9gg&usqp=CAU',
        }}
        resizeMode={mediaId ? 'cover' : 'contain'}
        style={{
          width: 40,
          height: 40,
          borderRadius: 50,
          marginRight: 10,
        }}
      />
      <View style={{ flex: 1 }}>
        <Text className="font-bold text-[#595858]">{userName}</Text>
        <Text className="text-gray-500">Met {metPeopleCount} people</Text>
      </View>
      <View>
        <TouchableOpacity
          onPress={() => followUnfollowUser(_id, isFollowed, index)}
          className={isFollowed ? 'bg-[#eeeeee]' : 'bg-[#52c3ff]'}
          style={{
            paddingVertical: 5,
            paddingHorizontal: 15,
            borderRadius: 5,
          }}>
          <Text style={{ fontSize: 13 }}>{isFollowed ? 'Following' : 'Follow'}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
