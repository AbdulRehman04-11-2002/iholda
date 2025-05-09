import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import Api from '../../../services/Api';

const LinkStore = ({ navigation, route }: any) => {
  const { linkedStore } = route?.params;
  // const [linkedStore, setLinkedStore] = useState<any>([]);
  // const getAllLinkedSTore = async () => {
  //   try {
  //     const response: any = await Api.getLinkedBusiness();
  //     setLinkedStore(response?.data);
  //   } catch (error) {
  //     console.log('🚀 ~ getAllLinkedSTore ~ error:', error);
  //   }
  // };

  // useEffect(() => {
  //   getAllLinkedSTore();
  // }, []);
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
          data={linkedStore}
          keyExtractor={(_, index) => index.toLocaleString()}
          renderItem={({ item }) => {
            console.log(item?._id, 'Itemof')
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
                      {item?.name}
                    </Text>
                    <Text className=" font-Regular text-[13.27px] leading-[16.9] tracking-[0.21px] text-black opacity-[0.7]">
                      {item?.address?.slice(0, 10)} | {item?.businessType}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('SelectItems', {
                      menuID: item?._id,
                    })
                  }>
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
