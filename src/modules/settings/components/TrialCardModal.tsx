import { View, Text, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import Animated, { SlideInDown } from 'react-native-reanimated';
import Modal from 'react-native-modal';
import { useNavigation } from '@react-navigation/native';

interface Props {
  visible: boolean;
  onClose: any;
  onpress: any;
}

const TrialModalCard = ({ visible, onClose, onpress }: Props) => {
  const navigation: any = useNavigation();
  return (
    <Modal
      isVisible={visible}
      onBackdropPress={() => onClose()}
      onBackButtonPress={() => onClose()}
    >
      <View className="flex-1 justify-center items-center ">
        <Animated.View
          className="justify-center items-center bg-white rounded-[20px] w-full"
          entering={SlideInDown}
        >
          <Image
            source={require('../../../../assets/images/trial.png')}
            className="rounded-tl-[20px] w-full rounded-tr-[20px]"
          />
          <View className="py-[32px] gap-[16px] items-center w-full">
            <Text className="px-[32px] font-medium text-[12px] text-[#676767]">Hey, Batrand</Text>
            <Text className="px-[32px] font-medium text-[16px] text-[#000]">
              Your 30-day trial has started!
            </Text>
            <Text className="font-Regular text-[12px] px-[84px] text-[#9E9E9E] text-center">
              You will get notifications about when your trial is about to end and more.
            </Text>
            <View className="flex-row items-center justify-center w-full">
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  navigation.navigate('SearchBusiness');
                }}
                className="py-[12px] ml-[6px] px-[35.5px] bg-[#00A3FF] rounded-full"
              >
                <Text className="font-bold text-[12px] text-[#fff]">CONTINUE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default TrialModalCard;
