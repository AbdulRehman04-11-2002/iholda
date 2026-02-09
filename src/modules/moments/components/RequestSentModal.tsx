import { Image, Modal, Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';

type Props = {
  visible: boolean;
  onClose: any;
  modalHeading: string;
  modalText: string;
  modalSubText: string;
  buttonText?: string;
  onPressButton?: any;
};

const RequestSentModal = ({
  visible,
  onClose,
  modalHeading,
  modalText,
  modalSubText,
  buttonText,
  onPressButton,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent animationType="fade">
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="items-center px-5 py-8 bg-white rounded-2xl w-full"
          entering={SlideInDown}>
          <Text className="text-[20px] text-black font-semibold mb-5">
            {modalHeading}
          </Text>

          <View className="flex-row justify-center items-center mb-5">
            <Image
              source={require('../../../../assets/images/girl-imag-1.png')}
              className="w-9 h-9 rounded-full"
            />
            <Image
              source={require('../../../../assets/images/girl-imag-1.png')}
              className="w-9 h-9 rounded-full -ml-2"
            />
            <Image
              source={require('../../../../assets/images/girl-imag-1.png')}
              className="w-9 h-9 rounded-full -ml-2"
            />
            <Image
              source={require('../../../../assets/images/girl-imag-1.png')}
              className="w-9 h-9 rounded-full -ml-2"
            />
          </View>

          <Text className="text-[15px] text-black text-center leading-[22px] mb-1">
            {modalText}
          </Text>
          <Text className="text-[15px] text-black text-center leading-[22px] mb-6">
            {modalSubText}
          </Text>

          <Pressable
            className="bg-[#30C04F] rounded-[22px] w-full py-3"
            onPress={onPressButton}>
            <Text className="text-center text-white font-bold text-[14px]">
              {buttonText}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default RequestSentModal;
