import { useState } from 'react';
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';

import FolloweTabItem from '../components/FollowerTabItem';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { useNavigation } from '@react-navigation/native';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Icons from '../../../components/Icons';
import CustomHeader from '../../../components/Header/CustomHeader';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import {
  useUserFollowersQuery,
  useUserMetsQuery,
  useUserSuggestionsQuery,
} from '../../../services/profile/profile.query';
import { useToggleFollowUserMutation } from '../../../services/profile/profile.mutation';
import { getApiErrorMessage } from '../../../services/client/error';
import Screen from '../../../components/Screen';

const FollowersScreen = ({ route, navigation }: any) => {
  const [tabIndex, setTabIndex] = useState<0 | 1 | 2>(route.params.index);
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useSelector(userSelector);
  const otherUserId = route.params?.userId;
  const otherUsername = route.params?.userName;
  const dispatch = useDispatch();

  // Determine which user ID to use for API calls
  const targetUserId = otherUserId || user?._id;
  const isMe = (id: string) => id === user?._id;

  const followersQuery = useUserFollowersQuery(targetUserId, tabIndex === 0);
  const metsQuery = useUserMetsQuery(targetUserId, tabIndex === 1);
  const suggestionsQuery = useUserSuggestionsQuery(tabIndex === 2);

  const toggleFollowMutation = useToggleFollowUserMutation();

  const rawData =
    tabIndex === 0
      ? followersQuery.data?.data?.users ?? []
      : tabIndex === 1
      ? metsQuery.data?.data?.users ?? metsQuery.data?.data?.data ?? []
      : suggestionsQuery.data?.data?.users ?? suggestionsQuery.data?.data?.data ?? [];

  const data = !searchQuery
    ? rawData
    : rawData.filter(d => {
        const username = d?.userName || d?.username || '';
        return username.toLowerCase().includes(searchQuery.toLowerCase());
      });

  const followUnfollowUser = async (userId: string, followed: boolean) => {
    try {
      await toggleFollowMutation.mutateAsync({ userId, followed });
    } catch (error) {
      const errorMessage = getApiErrorMessage(error);
      console.error('Error following/unfollowing user:', errorMessage);
    }
  };

  const isLoading =
    tabIndex === 0
      ? followersQuery.isLoading
      : tabIndex === 1
      ? metsQuery.isLoading
      : suggestionsQuery.isLoading;

  return (
    <Screen statusBarStyle="dark-content"><View className="bg-white flex-1">
      <View className="px-5">
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text className={text({ type: 'm18', class: 'text-black' })}>
              {otherUsername ?? user?.userName}
            </Text>
          }
        />
      </View>
      <View className="flex-row justify-between items-center border-b-b1 border-white-o-30 mt-3">
        <FolloweTabItem
          title="Followers"
          isSelected={tabIndex === 0}
          onPressTabItem={() => setTabIndex(0)}
        />
        <FolloweTabItem
          title="Met"
          isSelected={tabIndex === 1}
          onPressTabItem={() => setTabIndex(1)}
        />
        <FolloweTabItem
          title="Suggestions"
          isSelected={tabIndex === 2}
          onPressTabItem={() => setTabIndex(2)}
        />
      </View>

      <View style={{ height: 20 }} />

      <View className="my-4 mx-3">
        <Input
          style={{
            backgroundColor: '#f4f4f4',
            color: 'black',
          }}
          cursorColor="black"
          onChangeText={setSearchQuery}
          placeholderTextColor={colors['black-o-30']}
          placeholder="search"
          customInputClass="text-black py-2"
          leftIcon={<Icons.MagnitudeIcon color={colors['black-o-80']} />}
        />
      </View>
      {isLoading ? (
        <ActivityIndicator size="large" color="black" style={{ marginTop: '50%' }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={item => item?._id || Math.random().toString()}
          renderItem={({ item }) => {
            // Handle different possible field names across different API responses
            const userName = item?.userName || item?.username || '';
            const firstName = item?.firstName || item?.first_name || item?.name || '';
            const photo = item?.photo || item?.profilePic || item?.avatar || '';
            const userId = item?._id || item?.userId || '';
            const isFollowed =
              item?.isFollowed || (item?.followers && item?.followers.includes(user?._id));
            const isFollowingMe = item?.following && item?.following.includes(user?._id);

            if (!userName) return null;

            return (
              <TouchableOpacity
                onPress={() => {
                  const isCurrentUser = isMe(userId);
                  if (!isCurrentUser) {
                    dispatch(setOtherUserProfileId(userId));
                  }
                  navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
                }}
                className="p-2 flex-row items-center px-4"
              >
                <Image
                  source={{
                    uri:
                      photo ||
                      'https://www.bsn.eu/wp-content/uploads/2016/12/user-icon-image-placeholder.jpg',
                  }}
                  resizeMode="cover"
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 50,
                    marginHorizontal: 10,
                    backgroundColor: '#FFE5B4',
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text className="font-semibold">{userName}</Text>
                  <Text className="text-gray-500">{firstName}</Text>
                </View>
                <View>
                  {userId === user?._id ? null : (
                    <TouchableOpacity
                      onPress={() => {
                        followUnfollowUser(userId, isFollowed);
                      }}
                      className={isFollowed ? 'bg-[#eeeeee]' : 'bg-[#52c3ff]'}
                      style={{
                        paddingVertical: 5,
                        paddingHorizontal: 15,
                        borderRadius: 5,
                      }}
                    >
                      <Text style={{ fontSize: 13 }}>
                        {isFollowed ? 'Following' : isFollowingMe ? 'Follow back' : 'Follow'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={() => (
            <View
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 50 }}
            >
              <Text style={{ fontSize: 16, color: 'black' }}>No users found</Text>
            </View>
          )}
        />
      )}
    </View></Screen>
  );
};

export default FollowersScreen;
