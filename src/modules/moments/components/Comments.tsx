import { View, Text, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { getImageLink } from '../helpers/imageHelpers';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const Comments = ({ item, commentsReply }: any) => {
  console.log('🚀 ~ Comments ~ item:', item);
  const { user } = useSelector(userSelector);
  const [pinnedComment, setPinnedComment] = useState<any>(null);

  const pinComment = (item: any) => {
    console.log('🚀 ~ pinComment ~ item:', item);
    setPinnedComment(item);
  };

  const unpinComment = () => {
    setPinnedComment(null);
  };
  return (
    <TouchableOpacity
      onLongPress={() => pinComment(item)}
      onPress={() => commentsReply(item?.userName)}>
      <View className="py-2">
        <View className="flex-row gap-2">
          <Image
            className={`w-8 h-8 ${item?.slogan !== 'Liked the live' && 'rounded-full'}`}
            resizeMode="contain"
            source={{ uri: getImageLink(item?.user?.photo?.mediaId) }}
          />
          <View className="mt-3 justify-center gap-1">
            <View
              className={`mt-[6px] text-[12px] ${
                item?.slogan && 'text-[16px] mt-0'
              } flex-row items-center`}>
              <Text className={`${item?.user._id === user?._id ? 'text-green-500' : 'text-white'}`}>
                {item?.user._id === user?._id ? 'You' : item?.user.userName}
                {'  '}
                {item?.slogan && <Text className="text-gray-400 text-[12px]">{item?.slogan}</Text>}
              </Text>
              {pinnedComment?.user._id === item?.user._id && (
                <TouchableOpacity
                  onPress={unpinComment}
                  className="min-h-[17.35px] ml-4 px-[5px] bg-white rounded-[9px] flex-row items-center justify-between">
                  <Text className="text-black text-[10px]">Pinned</Text>
                  <Image source={require('../../../../assets/images/cross-circle.png')} />
                </TouchableOpacity>
              )}
            </View>
            {item?.text && (
              <Text
                className={`text-[12px] ${
                  item?.user._id === user?._id ? 'text-green-500 ' : 'text-white '
                }`}>
                {item.text}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default Comments;
