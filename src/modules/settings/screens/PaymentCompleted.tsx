import { View, Text, Image, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import PaymentCardModal from '../components/PaymentCardModal';
import Screen from '../../../components/Screen';

const PaymentCompleted = ({ navigation }: any) => {
  const [paymentCardModal, setPaymentCardModal] = useState(true);
  return (
    <Screen statusBarStyle="dark-content"><View className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center">
        <Image source={require('../../../../assets/images/Tick-Button.png')} />
        <Text className="mt-[15px] text-black text-[24px]">Application sent.</Text>
      </View>
      <View className="items-center mb-[100px]">
        <View className="flex-row items-center gap-[16px]">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="px-[66.75px] py-[12.27px] rounded-[38px] bg-[#E1E1E1] justify-center items-center">
            <Text className="text-[16px] text-[#6E6E6E]">Close</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('MomentsStack')}
            className="px-[66.75px] py-[12.27px] rounded-[38px] bg-[#389DD6] justify-center items-center">
            <Text className="text-[16px] text-[#fff]">Go Live</Text>
          </TouchableOpacity>
        </View>
      </View>
      <PaymentCardModal
        onpress={() => setPaymentCardModal(false)}
        visible={paymentCardModal}
        onClose={() => setPaymentCardModal(false)}
        desc="Your application has been sent and will be automatically accepted within few hours."
        btnText="Return"
      />
    </View></Screen>
  );
};

export default PaymentCompleted;
