import { View, Text, Image } from 'react-native';
import React from 'react';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { text } from '../../../../theme/text';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../../store/auth/userSelectors';

interface PROPS {
  label: string;
  anotherLabel?: boolean;
  wallet?: boolean;
  navigationBoolean?: boolean;
  TreeData?: any;
}
const FreindTreeHeader: React.FC<PROPS> = ({
  label,
  anotherLabel,
  wallet,
  navigationBoolean,
  TreeData,
}) => {
  const navigation: any = useNavigation();
  const { user } = useSelector(userSelector);

  return (
    <View className="py-8 px-5">
      <View className={`flex-row items-center ${anotherLabel && 'justify-between'}`}>
        <View className="w-1/4">
          <Fontisto
            name="arrow-left-l"
            size={25}
            onPress={() =>
              navigationBoolean ? navigation.navigate('FeedStack') : navigation.goBack()
            }
          />
        </View>
        <Text className={`w-1/2 text-center`}>{label}</Text>
        <View className="w-1/4">
          {wallet ? (
            <View className="flex-row items-center justify-end">
              <Image
                source={require('../../../../../assets/images/Warehouse.png')}
                className="w-6 h-6"
              />
              <Text className={`${text({ type: 'r12' })} ml-1`}>
                {TreeData?.applesProduced}/{TreeData?.harvestCapacity}
              </Text>
            </View>
          ) : (
            anotherLabel && (
              <View className="bg-[#cdffae] rounded-full">
                <Text className={`${text({ type: 'r12' })} my-1 mx-3`}>
                  Avl <Text className={`font-black`}>{user?.cp?.toFixed(1)}</Text>
                </Text>
              </View>
            )
          )}
        </View>
      </View>
    </View>
  );
};

export default FreindTreeHeader;
