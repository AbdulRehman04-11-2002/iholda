import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const Discount = ({ navigation }: any) => {
  return (
    <View className="flex-1">
      <View className="bg-white py-[18px] px-[10.5px] border-b border-gray-300">
        <CustomHeader
          showBackIcon
          customIcon={
            <MaterialIcons
              name="arrow-back-ios"
              color="#000"
              size={24}
              onPress={() => navigation.goBack()}
            />
          }
          ShowBackText="Back"
          centerComponent={
            <Text className="font-semibold text-[16px] leading-[22] text-black">Discount</Text>
          }
        />
      </View>
      <View className="pt-[55px] px-[19px]">
        <TextInput
          placeholder="Enter discount code"
          className="text-[#00000080] bg-[#CBCBCB] rounded-[57px] px-[32px] py-[12px] opacity-[0.6]"
        />
      </View>
      <View className="flex-1 justify-end items-center mb-5">
        <TouchableOpacity className="rounded-[23.89px h-[50px] w-[262px] rounded-full justify-center items-center bg-black">
          <Text className="font-medium text-[14px] tracking-[1.29px] text-white">Apply code</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Discount;

const styles = StyleSheet.create({
  //   shadowBox: {
  //     backgroundColor: 'white',
  //     elevation: 5, // Adjust the elevation value for desired shadow effect
  //   },
});
