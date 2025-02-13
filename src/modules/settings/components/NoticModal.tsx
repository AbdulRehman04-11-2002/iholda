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
}

const NoticeCardModal = ({
  visible,
  onClose,
  onpress,
  onpress2,
  title,
  desc,
  btnText1,
  btnText2,
  isSingleBtn,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center bg-white rounded-[20px] py-[15px] w-full"
          entering={SlideInDown}>
          <View className="p-[24px] items-center gap-[24px]">
            <Text className="font-medium text-[22ppx] leading-[23] text-black">{title}</Text>
            <Text className="font-Regular text-center text-[16ppx] leading-[23] text-black">
              {desc}
            </Text>
            {!isSingleBtn ? (
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={onpress}
                  className={`justify-center mr-[5px] items-center rounded-[44px] w-1/2 py-[12px] bg-[#F0F0F0]`}>
                  <Text className="uppercase font-bold text-[10px] text-[#747474]">{btnText1}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onpress2}
                  className={`justify-center items-center rounded-[44px] w-1/2 py-[12px] bg-[#00A3FF]`}>
                  <Text className="uppercase font-bold text-[10px] text-[#fff]">{btnText2}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row items-center">
                <TouchableOpacity
                  onPress={onpress}
                  className="justify-center ml-[12px] items-center rounded-[44px] px-[45px] py-[12px] bg-[#00A3FF]">
                  <Text className="uppercase font-bold text-[10px] text-[#fff]">{btnText1}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default NoticeCardModal;
