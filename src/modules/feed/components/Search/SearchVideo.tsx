import React, { useState } from 'react';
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
  const media = postMedia?.[0];
  const placeholderColor = '#d9d9d9';
  const [loadFailed, setLoadFailed] = useState(false);
  const hasImage = !!(media?.mediaId || post?.thumbnail?.mediaId);
  const isVideo = Boolean(media?.mediaType?.includes('video'));

  const renderMediaContent = () => {
    if (hasImage && !loadFailed) {
      const sourceUri = media?.mediaType?.includes('video')
        ? post?.thumbnail?.mediaId
        : media?.mediaId;

      return (
        <Image
          source={{ uri: sourceUri }}
          resizeMode="cover"
          className="w-[100%] h-[240px]"
          style={{ backgroundColor: placeholderColor }}
          onError={() => setLoadFailed(true)}
        />
      );
    }

    // Fallback placeholder so empty posts don't appear as blank white tiles
    return (
      <View className="w-[100%] h-[240px] items-center justify-center" style={{ backgroundColor: placeholderColor }}>
        <Ionicons name="image-outline" size={32} color="#9ca3af" />
      </View>
    );
  };

  return (
    <TouchableOpacity
      className="w-[49.8%] mb-1"
      onPress={() => {
        const targetPostId = post?._id ?? post?.post?._id ?? post?.met ?? post?.postId;
        const isMoment =
          Boolean(post?.met) ||
          Boolean(post?.post?.met) ||
          (Array.isArray(post?.metUsers) && post.metUsers.length >= 2) ||
          (Array.isArray(post?.post?.metUsers) && post.post.metUsers.length >= 2);
        if (targetPostId) {
          navigation.navigate(isMoment ? 'MomentDetailView' : 'FeedDetailView', {
            postId: targetPostId,
          });
        }
      }}
    >
      <View className="relative w-[100%] h-[240px]" style={{ backgroundColor: placeholderColor }}>
        {renderMediaContent()}
        <View className="flex-row bottom-9 p-1 bg-opacity-50 justify-between items-center">
          <Text className="text-white font-Regular text-[12px] px-1">
            @{postUsers ? postUsers[0]?.userName : ''}
          </Text>
          {isVideo ? (
            <View className="flex-row items-center gap-0.5 px-1">
              <Ionicons name="play-outline" color="white" size={18} />
              <Text className="text-white text-[12px]">{formatViewCount(post?.viewCount)}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}
