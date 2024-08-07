import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';

const LinkStore = ({ navigation }: any) => {
  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={{ paddingHorizontal: 26, paddingVertical: 15.5 }}>
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text className="font-Regular text-[14.15px] tracking-[0.54px] text-black">
              Linked stores
            </Text>
          }
        />
      </View>
      <View className="py-[48.4px] px-[9.88px]">
        <FlatList
          data={[1, 2]}
          keyExtractor={(_, index) => index.toLocaleString()}
          renderItem={({ item }) => {
            return (
              <View
                // onPress={() => navigation.navigate('BusinessProfile')}
                className="rounded-xl flex-row bg-[#FAFAFA] pl-1.5 pr-6 py-[7px] justify-between items-center mb-[23.33px]">
                <View className="flex-row items-center gap-[5.1px]">
                  <Image
                    className="rounded-[9.8px] w-[58.89px] h-[58.89px]"
                    source={require('../../../../assets/images/business-avatar.png')}
                  />
                  <View>
                    <Text className=" font-semibold text-[16.33px] leading-[16.9] text-black opacity-[0.7]">
                      London pub
                    </Text>
                    <Text className=" font-Regular text-[13.27px] leading-[16.9] tracking-[0.21px] text-black opacity-[0.7]">
                      Location | Type
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('SelectItems')}>
                  <Text className=" font-Regular text-[13.27px] leading-[16.9] tracking-[0.21px] text-black">
                    Select
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </View>
    </View>
  );
};

export default LinkStore;
