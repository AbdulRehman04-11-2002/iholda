import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import React, { useEffect } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Icons from '../../../components/Icons';
import BusinessImage from '../../../../assets/svg/BusinessImage.svg';
import Api from '../../../services/Api';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import { useDispatch } from 'react-redux';

const LinkedBusinesses = ({ navigation }: any) => {
  const [businessDetails, setBusinessDetails] = React.useState<any>([]);
  const [isTrue, setIsTrue] = React.useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    getAllLinkedBusiness();
  }, []);

  const getAllLinkedBusiness = async () => {
    try {
      const response: any = await Api.getLinkedBusiness();
      setBusinessDetails(response?.data);
    } catch (error) {
      console.log('🚀 ~ getAllLinkedBusiness ~ error:', error);
    }
  };
  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={{ paddingHorizontal: 26, paddingVertical: 15.5 }}>
        {isTrue ? (
          <>
            <CustomHeader showBackIcon />
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('SearchBusiness')}
              className="py-[38px] flex-row items-center">
              <View className="absolute left-[18px] z-50">
                <AntDesign name="search1" size={18} />
              </View>
              <View className="font-Regular w-full text-[#78858F] text-[14.62px] py-[14px] pl-[47px] pr-[18px] border border-[#F3F3F3] rounded-[56.24px] bg-[#F3F3F3]">
                <Text style={{ color: '#78858F' }}>Search business to link</Text>
              </View>
            </TouchableOpacity>
          </>
        ) : (
          <View className="flex-row items-center gap-[13.6px]">
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Icons.ArrowLeftIcon />
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('SearchBusiness')}>
              <View className="py-[38px] flex-row items-center w-[92%]">
                <View className="absolute left-[18px] z-50">
                  <AntDesign name="search1" size={18} />
                </View>
                <View className="font-Regular text-[#78858F] text-[14.62px] py-[14px] pl-[47px] pr-[18px] border border-[#F3F3F3] rounded-[56.24px] bg-[#F3F3F3] w-full">
                  <Text style={{ color: '#78858F' }}>Search business to link</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        <View className="">
          {!businessDetails.length ? (
            <View className="items-center">
              <BusinessImage width={250} height={250} />
              <Text className="px-[50px] py-[34px] text-center leading-[16.9] font-Regular text-[13.27px] tracking-[0.21px] text-black">
                You currently don’t have any business linked to your profile
              </Text>
            </View>
          ) : (
            <FlatList
              data={businessDetails}
              keyExtractor={(_, index) => index.toLocaleString()}
              renderItem={({ item }) => {
                console.log(item?.photos[0], 'Item.photos[0]')
                return (
                  <View className="flex-row justify-between items-center mb-[23.33px]">
                    <View className="flex-row items-center gap-[5.1px]">
                      <Image
                        className="rounded-[9.8px] w-[58.89px] h-[58.89px]"
                        source={{ uri: item?.photos[0]}}
                      />
                      <View>
                        <Text className=" font-semibold text-[16.33px] leading-[16.9] text-black opacity-[0.7]">
                          {item?.name}
                        </Text>
                        <Text className=" font-Regular text-[13.27px] leading-[16.9] tracking-[0.21px] text-black opacity-[0.7]">
                          {`${item?.address?.slice(0, 10)}...`} | {item?.businessType}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        dispatch(setSelectedRestaurant(item));
                        navigation.navigate('RestaurentDetail', { item, businessUnLink: true });
                      }}>
                      <Text>View</Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          )}
        </View>
      </View>
    </View>
  );
};

export default LinkedBusinesses;

const styles = StyleSheet.create({});
