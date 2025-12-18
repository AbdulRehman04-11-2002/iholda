import { View, Text, Image, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icons from '../../../components/Icons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Api from '../../../services/Api';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useDispatch } from 'react-redux';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';

const SearchBusiness = ({ navigation }: any) => {
  const [isSearchValue, setIsSearchValue] = useState<any>('');
  const [restaurantData, setRestaurantData] = useState<any>([]);
  const dispatch = useDispatch();

  const abortControllerRef = useRef<AbortController | null>(null);
  const abortController = new AbortController();
  abortControllerRef.current = abortController;

  useEffect(() => {
    fetchData();
  }, [isSearchValue]);

  const fetchData = async () => {
    try {
      const response = await getData(abortController.signal);
      setRestaurantData(response?.data.restaurants);
    } catch (error) {
      console.log('🚀 ~ fetchData ~ error:', error);
    }
  };
  console.log(restaurantData, 'restaurantData');
  async function getData(signal: AbortSignal) {
    const url =
      Api.baseUrl +
      `met/all?type=${'restaurant'}` +
      (isSearchValue ? '&search=' + isSearchValue.toLowerCase() : '');
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        ...Api._getAuthorization(),
      },
      signal,
    });
    return { ...(await response.json()), status: response.status };
  }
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
              onChangeText={setIsSearchValue}
            />
            <TouchableOpacity className="absolute right-5">
              <Icons.SearchIcon color="#979797" width="20" height="20" />
            </TouchableOpacity>
          </View>
        </View>
        <View className="pb-[26px] pt-[26px] px-[17px] flex-row justify-between flex-wrap">
          {restaurantData.length ? (
            restaurantData.map((item: any) => {
              return (
                <TouchableOpacity
                  onPress={() => {
                    dispatch(setSelectedRestaurant(item));
                    navigation.navigate('RestaurentDetail', { item, businessLink: true });
                  }}
                  key={item?._id}
                  className="w-[49%] pb-[20.6px]">
                  <View>
                    <TouchableOpacity className="p-[4.5px] bg-red-500 absolute right-[8px] top-[8px] z-50 rounded-[5px] rounded-bl-none">
                      <Text className="font-bold text-[9.3px] tracking-[0.23px] text-white">
                        20%
                      </Text>
                    </TouchableOpacity>
                    <Image
                      source={{ uri: item?.coverImage }}
                      className="w-full rounded-[5.14px] h-[240px]"
                    />
                  </View>
                  <View className="flex-row items-center justify-between pt-[8.23px]">
                    <Text className="font-medium text-[12px] text-black">{item?.name}</Text>
                    <View className="flex-row items-center gap-[2.33px] mr-[8.23px]">
                      <AntDesign name="star" color="#FFC859" size={20} />
                      <Text className="font-semibold text-black text-[14.4px]">
                        {item?.averageRating?.toFixed(1)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-black text-[14.4px]">No Restaurant Found...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SearchBusiness;
