import React from 'react';
import { View, Text, Image, TouchableOpacity, Dimensions } from 'react-native';
import AntIcon from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import CustomProfileAvatar from '../../../components/CustomProfileAvatar';

const { width } = Dimensions.get('window');

export interface ReviewItemProps {
  review: {
    _id: string;
    star?: number;
    post?: {
      _id?: string;
      media?: Array<{ mediaType?: string; mediaId?: string }>;
      thumbnail?: { mediaId?: string } | null;
    } | null;
    by?: {
      photo?: string;
      userName?: string;
    } | null;
  };
  onPress: (postId: string) => void;
}

export const ReviewItem = ({ review, onPress }: ReviewItemProps) => {
  const reviewMedia = review?.post?.media || [];
  const thumbnail = review?.post?.thumbnail?.mediaId || null;
  const reviewUser = review?.by || {};
  const isVideo = reviewMedia[0]?.mediaType?.includes('video');
  const mediaUri = isVideo ? thumbnail : reviewMedia[0]?.mediaId;

  return (
    <TouchableOpacity
      onPress={() => onPress(review?.post?._id || '')}
      className="mr-2 rounded-xl overflow-hidden"
      style={{ width: width / 3.5, height: width / 2.2 }}
    >
      {/* Media/Thumbnail */}
      {!mediaUri ? (
        <View className="h-full w-full bg-gray-300 rounded-xl" />
      ) : (
        <Image source={{ uri: mediaUri }} className="h-full w-full rounded-xl" resizeMode="cover" />
      )}

      {/* Video play icon */}
      {isVideo && (
        <View className="absolute top-[40%] left-[35%] bg-white/80 rounded-full p-2">
          <Ionicons name="play" size={20} color="#000" />
        </View>
      )}

      {/* Star rating badge */}
      <View className="absolute top-2 right-2 bg-white/90 rounded-xl px-1.5 py-0.5 flex-row items-center">
        <Text className="text-xs font-bold text-black">{review.star?.toFixed(1) || '0.0'}</Text>
        <AntIcon name="star" size={12} color="#ffc859" className="ml-0.5" />
      </View>

      {/* User info at bottom */}
      <View className="absolute bottom-0 left-0 right-0 bg-black/40 py-1.5 px-2 flex-row items-center">
        <View className="rounded-xl border-[1.5px] border-[#ffc859] mr-1.5">
          <CustomProfileAvatar
            photo={reviewUser?.photo}
            userName={reviewUser?.userName}
            size={20}
            redirectToProfile={false}
            extraStyles={{ borderRadius: 9999 }}
          />
        </View>
        <Text numberOfLines={1} className="text-white text-[10px] font-medium flex-1">
          @{reviewUser?.userName || 'username here'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ReviewItem;
