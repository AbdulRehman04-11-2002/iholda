import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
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
        const targetPostId = post?._id ?? post?.post?._id ?? post?.met ?? post?.postId;
        if (targetPostId) {
          navigation.navigate('FeedDetailView', { postId: targetPostId });
        }
      }}
    >
      <View className="relative w-[100%] h-[240px]">
        {postMedia[0]?.mediaType?.includes('video') ? (
          <Image
            source={{
              uri: post?.thumbnail?.mediaId,
            }}
            resizeMode="cover"
            className="w-[100%] h-[240px]"
          />
        ) : (
          <Image
            source={{
              uri: postMedia[0]?.mediaId,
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
    </TouchableOpacity>
  );
}
