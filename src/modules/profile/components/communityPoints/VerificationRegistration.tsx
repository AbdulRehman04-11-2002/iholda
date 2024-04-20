import { View, Text, Image } from 'react-native';
import React from 'react';
import { text } from '../../../../theme/text';
import Icon from 'react-native-vector-icons/FontAwesome6';
import Entypo from 'react-native-vector-icons/Entypo';

interface Props {
  label: string;
  labelRating: number;
  list?: string[];
  image?: boolean;
}

const VerificationRegistration: React.FC<Props> = ({ label, labelRating, list, image }) => {
  return (
    <View className="bg-[#f7f7f7] px-3 py-2 rounded-xl gap-2 mt-7">
      <View className="flex-row items-center">
        <Text className={`${text({ type: 'b18' })}`}>{label}</Text>
        <Text className={`${text({ type: 'b34' })} ml-12 text-[#dedede] font-black`}>
          {labelRating}%
        </Text>
      </View>
      <View className={`${list ? 'flex-row justify-between' : 'flex-row-reverse'}`}>
        <View className="">
          {list?.map(item => {
            return (
              <View className="flex-row items-center">
                <Entypo name="dot-single" />
                <Text className={`text-[10px]`}>{item}</Text>
              </View>
            );
          })}
        </View>
        <View className="bg-green-500 rounded-full w-8 h-8 items-center justify-center">
          <Icon name="check" size={20} color="#fff" />
        </View>
      </View>
      <View>
        {image ? (
          <View className="flex-row items-center gap-5">
            <View className="items-center">
              <Image
                source={require('../../../../../assets/images/CommentUserAvatar.png')}
                className="w-8 h-8 rounded-full"
              />
              <Text className={text({ type: 'r10' })}>refrence 1</Text>
            </View>
            <View className="items-center">
              <Image
                source={require('../../../../../assets/images/CommentUserAvatar.png')}
                className="w-8 h-8 rounded-full"
              />
              <Text className={text({ type: 'r10' })}>refrence 1</Text>
            </View>
          </View>
        ) : (
          <Text className={`${text({ type: 'r12' })}`}>
            User was referred by <Text className="font-black">@username</Text> and completed
            authentication and registration
          </Text>
        )}
      </View>
    </View>
  );
};

export default VerificationRegistration;
