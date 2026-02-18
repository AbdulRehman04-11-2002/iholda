import { View, Text, ScrollView, Image, TouchableOpacity } from 'react-native';
import React, { useEffect } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { height } from '../../../utils/helpers';
import BusinessCardModal from '../components/BusinessCardModal';
import socketService from '../../../services/client/Socket';
import { socketEvent } from '../../../services/socket/events';
import Screen from '../../../components/Screen';

const RequestBusinessSent = ({ navigation, route }: any) => {
  const isSmallScreen = height < 700;
  const { response, item } = route?.params;

  const acceptLinkBusiness = (businessData: any) => {
    if (businessData?.data.status === 'accepted') {
      navigation.navigate('BusinessRequestAcceptAndReject', {
        isRejected: true,
        item,
      });
    }
  };
  const rejectLinkBusiness = (businessData: any) => {
    if (businessData?.data.status === 'rejected') {
      navigation.navigate('BusinessRequestAcceptAndReject', {
        isRejected: false,
        item,
      });
    }
  };
  console.log(response?.data, 'response?.dy');
  useEffect(() => {
    return socketService.subscribeMany([
      {
        event: socketEvent.acceptLinkBusinessForUser(response?.data.sender),
        handler: acceptLinkBusiness,
      },
      {
        event: socketEvent.rejectLinkBusinessForUser(response?.data.sender),
        handler: rejectLinkBusiness,
      },
    ]);
  }, [response?.data.sender]);
  return (
    <Screen statusBarStyle="dark-content"><ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-[20px] py-[20px]">
        <CustomHeader
          showBackIcon
          centerComponent={<Text className="text-base ">Request sent</Text>}
        />
      </View>
      <View className={`${isSmallScreen ? 'mb-8 mt-8' : 'mb-10 mt-14'} items-center`}>
        <Text className={'font-bold text-[40.89px] text-center'}>All Done!!</Text>
        <Image
          source={require('../../../../assets/images/checkImage.png')}
          className="mt-[77.9px]"
        />
      </View>
      <View className="pt-[92px]">
        <Text className={'text-center text-[14px] px-[30px] text-[#00000066]'}>
          Your request have now been submitted to {response?.data?.name}. You will receive a
          confirmation when they respond.
        </Text>
      </View>
      <View className="flex-1 items-center justify-end mb-[80.47px]">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="rounded-[38px] border-[5px] border-[#389DD6] py-[12.27px] px-[50px] justify-center items-center"
        >
          <Text className="text-[18.4px] tracking-[0.71px] text-black">Close</Text>
        </TouchableOpacity>
      </View>
      {/* <BusinessCardModal
        onpress={() => navigation.navigate('BusinessRequestAcceptAndReject')}
        visible={businessCardModal}
        onClose={() => navigation.navigate('ScanDiscountCode')}
        onpress2={() => navigation.navigate('ScanDiscountCode')}
        title="Link Business"
        desc="By linking this business to your profile, you get notifications concerning this business."
        btnText1="Cancel"
        btnText2="Link Business"
      /> */}
    </ScrollView></Screen>
  );
};

export default RequestBusinessSent;
