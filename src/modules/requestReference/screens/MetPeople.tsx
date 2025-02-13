import { View, Text, Image, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icons from '../../../components/Icons';
import AntDesign from 'react-native-vector-icons/AntDesign';

const navigationData = [
  {
    id: '1',
    title: 'People',
  },
  {
    id: '2',
    title: 'Videos',
  },
  {
    id: '3',
    title: 'Live',
  },
  {
    id: '4',
    title: 'Shopping',
  },
  {
    id: '5',
    title: 'Resturants',
  },
];

const MetPeople = ({ navigation }: any) => {
  const [activeMenus, setActiveMenus] = React.useState<any>();
  const [activeMenuName, setActiveMenuName] = React.useState<string>('');
  return (
    <View className="py-[24px] ">
      <ScrollView>
        {/* <View className="flex-row justify-between items-center px-[35px]">
          <MaterialIcons
            name="arrow-back-ios"
            color="#000"
            size={24}
            onPress={() => navigation.goBack()}
          />
          <Image source={require('../../../../assets/images/hamburgur.png')} />
        </View> */}
        <View className="py-[24px] px-[27px] relative flex-row items-center">
          <MaterialIcons
            name="arrow-back-ios"
            color="#000"
            size={24}
            onPress={() => navigation.navigate('SettingsStack')}
          />
          <View className="w-[90%] flex-row items-center">
            <TextInput
              placeholder="Resturants"
              className="rounded-[45px] border border-[#CECECE] w-full text-[#0000006b] text-[14px] pl-[27px] py-[8px] pr-[15px]"
              placeholderTextColor="#0000006b"
            />
            <TouchableOpacity className="absolute right-5">
              <Icons.SearchIcon color="#979797" width="20" height="20" />
            </TouchableOpacity>
          </View>
        </View>
        <View className="">
          <ScrollView
            horizontal
            // contentContainerStyle={{ gap: 15 }}
            showsHorizontalScrollIndicator={false}>
            {navigationData?.map(item => {
              return (
                <>
                  <TouchableOpacity
                    key={item?.id}
                    onPress={() => {
                      setActiveMenus(item?.id);
                      setActiveMenuName(item?.title.toLowerCase());
                    }}
                    className={`${
                      item?.id === activeMenus && 'border-[#000] border-b-[2px]'
                    } px-[18px] py-[5px] flex-row items-center`}>
                    {item?.title.toLocaleLowerCase() === 'live' && (
                      <View className="h-[8px] w-[8px] rounded-full bg-[#F13F59] mr-[4px]" />
                    )}
                    <Text
                      className={`text-[14.72px]  ${
                        item?.id === activeMenus
                          ? 'text-black font-bold'
                          : 'text-[#767676] font-Regular'
                      }`}>
                      {item?.title}
                    </Text>
                  </TouchableOpacity>
                </>
              );
            })}
          </ScrollView>
          <View className="w-full h-[1px] bg-[#707070]" />
        </View>
        {activeMenuName === 'resturants' && (
          <>
            <View className="py-[38px] px-[17px]">
              <View>
                <Image
                  source={require('../../../../assets/images/resturant.png')}
                  className="w-full rounded-3xl"
                />
                <View className="absolute bottom-6 right-8 flex-row items-center">
                  <TouchableOpacity>
                    <Icons.HeartIcon />
                  </TouchableOpacity>
                  <Text className="text-white text-[12px]">112</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-between pt-[8px]">
                <Text className="font-medium text-[14px] text-black">Teras Ibunya Angga</Text>
                <View className="flex-row items-center gap-[12px]">
                  <AntDesign name="star" color="#FFC859" size={20} />
                  <Text className="font-semibold text-black text-[14px]">5.0</Text>
                </View>
              </View>
            </View>
            <View className="pb-[26px] pt-[9px] px-[17px] flex-row justify-between flex-wrap">
              {[1, 2, 3, 4, 5].map(item => {
                return (
                  <View className="w-[49%] pb-[20.6px]">
                    <View>
                      <Image
                        source={require('../../../../assets/images/resturant.png')}
                        className="w-full rounded-md"
                      />
                      <View className="absolute bottom-4 right-4 flex-row items-center">
                        <TouchableOpacity>
                          <Icons.HeartIcon />
                        </TouchableOpacity>
                        <Text className="text-white text-[12px]">112</Text>
                      </View>
                    </View>
                    <View className="flex-row items-center justify-between pt-[8.23px]">
                      <Text className="font-medium text-[10.29px] text-black">
                        Teras Ibunya Angga
                      </Text>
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
        {activeMenuName === 'people' && (
          <>
            <View className="pb-[26px] pt-[26px] px-[17px] flex-row justify-between flex-wrap">
              {[1, 2, 3, 4, 5].map(item => {
                return (
                  <View className="w-[49%] pb-[20.6px]">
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

export default MetPeople;
