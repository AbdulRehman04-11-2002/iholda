import { View, Text } from 'react-native';
import React from 'react';
import WhiteHeart from '../../../../assets/svg/WhiteHeart.svg';
import ShoppingBag from '../../../../assets/svg/ShoppingBag.svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';

const CommentsActivity = ({ item }: any) => {
  const { user } = useSelector(userSelector);
  const activityType = item?.type;
  const activityUser =
    item?.user && typeof item.user === 'object'
      ? item.user
      : {
          _id: item?.userId,
          userName:
            typeof item?.user === 'string'
              ? item.user
              : item?.userName || item?.buyerName || 'Someone',
        };

  const isCurrentUser = Boolean(activityUser?._id && user?._id && activityUser?._id === user?._id);
  const actionText =
    activityType === 'buy'
      ? isCurrentUser
        ? 'bought an order'
        : 'has bought an order'
      : 'liked the live';

  return (
    <View className="py-2">
      <View className="flex-row gap-2 items-center">
        <View className="w-8 h-8 items-center justify-center">
          {activityType === 'buy' ? <ShoppingBag /> : <WhiteHeart />}
        </View>
        <View className="justify-center pl-1">
          <View className={`flex-row items-center`}>
            <Text
              className={`text-[16px] ${
                isCurrentUser ? 'text-green-500' : 'text-white'
              } `}>
              {isCurrentUser ? 'You' : activityUser?.userName || 'Someone'}
              {'  '}
              <Text className="text-gray-400 text-[12px]">{actionText}</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CommentsActivity;
