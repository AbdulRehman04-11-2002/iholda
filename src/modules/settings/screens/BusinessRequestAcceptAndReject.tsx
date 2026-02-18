import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import React from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { height } from '../../../utils/helpers';
import BusinessCardModal from '../components/BusinessCardModal';
import { setSelectedRestaurant } from '../../../store/restaurant/restaurantSlice';
import { useDispatch } from 'react-redux';
import Screen from '../../../components/Screen';

const BusinessRequestAcceptAndReject = ({ navigation, route }: any) => {
  const isSmallScreen = height < 700;
  const [businessCardModal, setBusinessCardModal] = React.useState(false);
  const { isRejected, item } = route?.params;
  const dispatch = useDispatch();

  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fff' }}>
      <View className="px-[5px] py-[40px]">
        <CustomHeader
          showBackIcon
          importIcon={true}
          showBackText="Back"
          centerComponent={
            <Text className="font-semibold text-[17px] leading-[22] tracking-[-0.43px] text-black">
              Notification
            </Text>
          }
        />
        <View className="w-full h-[1px] bg-gray-500 mt-5" />
      </View>
      <View className={`items-center bg-[#FAFAFA] mx-[8px] rounded-[17px] py-[112px]`}>
        <Text className={'font-bold text-[40.89px] text-center'}>
          {!isRejected ? 'Rejected' : 'Accepted'}
        </Text>
        <Image
          source={
            !isRejected
              ? require(`../../../../assets/images/cross-image.png`)
              : require(`../../../../assets/images/checkImage.png`)
          }
          className="mt-[77.9px]"
        />
        <View className="pt-[92px]">
          <Text className={'text-center text-[12px] px-[30px] text-[#000]'}>
            {!isRejected
              ? 'This seller has rejected your request to link their store to your profile.'
              : 'Your request to add Business name to your profile has been approved by owner. You will receive 6% commission for each item you sell.'}
          </Text>
        </View>
      </View>
      <View className="py-[80px] items-center">
        {!isRejected ? (
          <TouchableOpacity
            onPress={() => navigation.navigate('LinkedBusinesses')}
            className="rounded-[38px] bg-[#000] py-[12.27px] px-[50px] justify-center items-center">
            <Text className="text-[18.4px] tracking-[0.71px] text-white">Close</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            className="border-b-2 border-[#0066FF]"
            onPress={() => {
              dispatch(setSelectedRestaurant(item));
              navigation.navigate('RestaurentDetail', { item, businessUnLink: true });
            }}>
            <Text className="text-[14.97px] font-bold leading-[28.5] text-[#0066FF]">
              View Business
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <BusinessCardModal
        onpress={() => navigation.navigate('LinkedBusinesses')}
        visible={businessCardModal}
        onClose={() => setBusinessCardModal(false)}
        title="Link Business"
        desc="By linking this business to your profile, you get notifications concerning this business."
        btnText1="Cancel"
        btnText2="Link Business"
      />
    </ScrollView></Screen>
  );
};

export default BusinessRequestAcceptAndReject;
