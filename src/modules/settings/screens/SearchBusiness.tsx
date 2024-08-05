import { View, Text, Image, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import React, { useState } from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icons from '../../../components/Icons';
import AntDesign from 'react-native-vector-icons/AntDesign';

const SearchBusiness = ({ navigation }: any) => {
  const [isSearchActive, setIsSearchActive] = useState<boolean>(true);

  return (
    <View className="py-[24px]">
      <ScrollView>
        <View className="py-[24px] px-[27px] relative flex-row items-center">
          <MaterialIcons
            name="arrow-back-ios"
            color="#000"
            size={24}
            onPress={() => navigation.goBack()}
          />
          <View className="w-[90%] flex-row items-center">
            <TextInput
              placeholder="Shops"
              className="rounded-[45px] border border-[#CECECE] w-full text-[#0000006b] text-[14px] pl-[27px] py-[8px] pr-[15px]"
              placeholderTextColor="#0000006b"
              onFocus={() => setIsSearchActive(true)}
            />
            <TouchableOpacity className="absolute right-5">
              <Icons.SearchIcon color="#979797" width="20" height="20" />
            </TouchableOpacity>
          </View>
        </View>

        {isSearchActive && (
          <>
            <View className="pb-[26px] pt-[26px] px-[17px] flex-row justify-between flex-wrap">
              {[1, 2, 3, 4, 5].map(item => {
                return (
                  <View key={item} className="w-[49%] pb-[20.6px]">
                    <View>
                      <TouchableOpacity className="p-[4.5px] bg-red-500 absolute right-[8px] top-[8px] z-50 rounded-[5px] rounded-bl-none">
                        <Text className="font-bold text-[9.3px] tracking-[0.23px] text-white">
                          20%
                        </Text>
                      </TouchableOpacity>
                      <Image
                        source={require('../../../../assets/images/resturant.png')}
                        className="w-full rounded-[5.14px]"
                      />
                    </View>
                    <View className="flex-row items-center justify-between pt-[8.23px]">
                      <Text className="font-medium text-[12px] text-black">Teras Ibunya Angga</Text>
                      <View className="flex-row items-center gap-[2.33px] mr-[8.23px]">
                        <AntDesign name="star" color="#FFC859" size={20} />
                        <Text className="font-semibold text-black text-[14.4px]">5.0</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default SearchBusiness;
