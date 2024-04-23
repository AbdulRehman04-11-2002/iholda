import { View, Text } from 'react-native';
import React from 'react';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { text } from '../../../../theme/text';
import { useNavigation } from '@react-navigation/native';

interface PROPS {
  label: string;
  anotherLabel?: boolean;
}
const FreindTreeHeader: React.FC<PROPS> = ({ label, anotherLabel }) => {
  const navigation = useNavigation();
  return (
    <View className="py-8 px-5">
      <View className={`flex-row items-center ${anotherLabel && 'justify-between'}`}>
        <Fontisto name="arrow-left-l" size={25} onPress={() => navigation.goBack()} />
        <Text className={`${anotherLabel && 'ml-3'} ${!anotherLabel && 'flex-1 text-center'} `}>
          {label}
        </Text>
        {anotherLabel && (
          <View className="bg-[#cdffae] rounded-full">
            <Text className={`${text({ type: 'r12' })} my-1 mx-3`}>
              Avl <Text className={`font-black`}>500CP</Text>
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default FreindTreeHeader;
