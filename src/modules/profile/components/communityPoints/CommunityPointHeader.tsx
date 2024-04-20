import { Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import Icons from '../../../../components/Icons';
import { text } from '../../../../theme/text';
import { useNavigation } from '@react-navigation/native';

interface Props {
  label: string;
}

const CommunityPointHeader: React.FC<Props> = ({ label }) => {
  const navigation = useNavigation();
  return (
    <View className="flex-row items-center">
      <Pressable onPress={() => navigation.goBack()} className="">
        <Icons.CrossIcon color={'#090909'} strokeWidth={42} />
      </Pressable>
      <View className="items-center flex-1">
        <Text className={`${text({ type: 'b20' })} text-[#090909] font-[800]`}>{label}</Text>
      </View>
    </View>
  );
};

export default CommunityPointHeader;
