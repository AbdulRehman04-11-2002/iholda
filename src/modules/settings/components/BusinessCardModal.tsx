import { View, Text, Modal, TouchableOpacity } from 'react-native';
import React from 'react';
import Animated, { SlideInDown } from 'react-native-reanimated';

interface Props {
  visible: boolean;
  onClose: any;
  onpress: any;
  onpress2?: any;
  title: string;
  desc: string;
  btnText1: string;
  btnText2?: string;
  isSingleBtn?: boolean;
  btnColor?: string;
}

const BusinessCardModal = ({
  visible,
  onClose,
  onpress,
  onpress2,
  title,
  desc,
  btnText1,
  btnText2,
  isSingleBtn,
  btnColor,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center bg-white rounded-[20px] w-full max-h-[80%]"
          entering={SlideInDown}>
          <View className="p-[24px] items-center gap-[24px]">
            <Text className="font-medium text-[22px] leading-[26px] text-black">{title}</Text>
            <Text className="font-Regular text-center text-[16px] leading-[23px] text-black">
              {desc}
            </Text>
            {!isSingleBtn ? (
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={onpress2}
                  className="justify-center mr-[12px] items-center rounded-[44px] px-[16px] py-[12px] bg-[#F0F0F0]">
                  <Text className="font-bold text-[12px] text-[#747474]">{btnText1}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onpress}
                  className={`justify-center ml-[12px] items-center rounded-[44px] px-[21px] py-[12px] ${
                    btnColor ? `bg-[${btnColor}]` : 'bg-[#00A3FF]'
                  }`}>
                  <Text className="font-bold text-[12px] text-[#fff]">{btnText2}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={onpress}
                  className="justify-center ml-[12px] items-center rounded-[44px] px-[45px] py-[12px] bg-[#00A3FF]">
                  <Text className="font-bold text-[12px] text-[#fff]">{btnText1}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default BusinessCardModal;
