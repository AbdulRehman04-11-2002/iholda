import { View, Text, Modal, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import Animated, { SlideInDown } from 'react-native-reanimated';

interface Props {
  visible: boolean;
  onClose: any;
  onpress: any;
  desc: string;
  btnText: string;
}

const PaymentCardModal = ({ visible, onClose, onpress, desc, btnText }: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center bg-white rounded-[20px] py-[15px] w-full"
          entering={SlideInDown}>
          <View className="p-[24px] items-center gap-[24px]">
            <Image source={require('../../../../assets/images/check-green-icon.png')} />
            <Text className="font-Regular text-center text-[16ppx] leading-[23] text-black">
              {desc}
            </Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={onpress}
                className="justify-center ml-[12px] items-center rounded-[44px] px-[45px] py-[12px] bg-[#F0F0F0] w-full">
                <Text className="font-bold text-[12px] text-[#747474]">{btnText}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default PaymentCardModal;
