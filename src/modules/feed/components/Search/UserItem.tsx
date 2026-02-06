import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import CustomProfileAvatar from '../../../../components/CustomProfileAvatar';
import { useToggleFollowUserMutation } from '../../../../services/profile/profile.mutation';

export default function UserItem({
  onPress,
  mediaId,
  userName,
  metPeopleCount,
  searchResult,
  setSearchResult,
  isFollowed,
  _id,
  index,
  refetch,
  photo,
}: any) {
  const toggleFollowMutation = useToggleFollowUserMutation();

  const getProfilePhoto = () => {
    if (photo?.mediaId) return getImageLink(photo.mediaId);
    if (typeof photo === 'string') return photo;
    if (mediaId) return getImageLink(mediaId);
    return undefined;
  };

  const followUnfollowUser = async (userId: string, isFollowed: boolean, index: number) => {
    try {
      console.log(userId, 'userId');
      await toggleFollowMutation.mutateAsync({ userId, followed: isFollowed });
      const updatedResults = [...searchResult];
      const userIndex = updatedResults.findIndex((d: any) => d._id === userId);
      if (userIndex !== -1) {
        updatedResults[userIndex] = {
          ...updatedResults[userIndex],
          isFollowed: !isFollowed,
        };
        setSearchResult(updatedResults);
      }
      refetch();
    } catch (error) {
      console.log('🚀 ~ followUnfollowUser ~ error:', error);
    }
  };
  return (
    <TouchableOpacity onPress={onPress} className="p-2 flex-row items-center px-4 w-full">
      <CustomProfileAvatar
        photo={getProfilePhoto()}
        userName={userName}
        size={40}
        extraStyles={{ marginRight: 10 }}
      />
      <View style={{ flex: 1, marginHorizontal: 10 }}>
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
          }}
        >
          <Text style={{ fontSize: 13 }}>{isFollowed ? 'Following' : 'Follow'}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}
