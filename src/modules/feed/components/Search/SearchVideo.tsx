import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { text } from '../../../../theme/text';
import { Text } from 'react-native';

const formatViewCount = (count: number) => {
  if (!count && count !== 0) {
    return '0';
  }
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'M';
  } else if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'K';
  } else {
    return count.toString();
  }
};

export default function SearchVideo({ postMedia, postUsers, post, navigation }: any) {
  return (
    <TouchableOpacity
      className="w-[49.8%] mb-1"
      onPress={() => {
        const users = postUsers?.map((e: any) => ({
          user: e,
        }));
        const met = !post?.met
          ? undefined
          : {
              _id: post?.met ? post?.met : null,
              users: postUsers,
            };
        const data = {
          users: users,
          bookmark: {
            post: { ...post, users: users, met },
            met,
            users,
            createdBy: post?.createdBy,
          },
        };
        navigation.navigate('FeedDetailView', { item: data });
      }}>
      <View className="relative w-[100%] h-[240px]">
        {postMedia[0]?.mediaType?.includes('video') ? (
          <Image
            source={{
              uri: getImageLink(post?.thumbnail?.mediaId),
            }}
            resizeMode="cover"
            className="w-[100%] h-[240px]"
          />
        ) : (
          <Image
            source={{
              uri: getImageLink(postMedia[0]?.mediaId),
            }}
            resizeMode="cover"
            className="w-[100%] h-[240px]"
          />
        )}
        <View className="flex-row bottom-9 p-1 bg-opacity-50 justify-between items-center">
          <Text className="text-white font-Regular text-[12px] px-1">
            @{postUsers ? postUsers[0]?.userName : ''}
          </Text>
          <View className="flex-row items-center gap-0.5 px-1">
            <Ionicons name="play-outline" color="white" size={18} />
            <Text className="text-white text-[12px]">{formatViewCount(post?.viewCount)}</Text>
          </View>
        </View>
      </View>
      {/* <Text className={text({ type: 'r12' })}>{post.metTitle}</Text>
      <View className="flex-row justify-between mt-1">
        <Text className={text({ type: 'r12' })} style={{ fontWeight: 'bold' }}>
          @{postUsers ? postUsers[0]?.userName : ''}
        </Text>
        <Text className={text({ type: 'r12' })}>{post?.likes?.length} likes</Text>
      </View> */}
    </TouchableOpacity>
  );
}
