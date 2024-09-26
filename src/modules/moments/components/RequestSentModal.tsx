import { Image, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';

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
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-[#fff] rounded-xl py-5 w-full"
          entering={SlideInDown}>
          <View className="justify-center items-center gap-7 w-full">
            <Text className={`text-[22px] text-black font-medium leading-[23px]`}>
              {modalHeading}
            </Text>
            <View className="flex-row justify-center items-center w-full pl-6">
              <Image
                source={require('../../../../assets/images/girl-imag-1.png')}
                className="w-8 h-8 rounded-full relative"
              />
              <Image
                source={require('../../../../assets/images/girl-imag-1.png')}
                className="w-8 h-8 rounded-full relative right-2"
              />
              <Image
                source={require('../../../../assets/images/girl-imag-1.png')}
                className="w-8 h-8 rounded-full relative right-4"
              />
              <Image
                source={require('../../../../assets/images/girl-imag-1.png')}
                className="w-8 h-8 rounded-full relative right-6"
              />
            </View>
            <View>
              <Text className={`text-[16px] text-black text-center leading-[18.75] font-normal`}>
                {modalText}
              </Text>
              <Text className={`text-[16px] text-black text-center leading-[18.75] font-normal`}>
                {modalSubText}
              </Text>
            </View>

            <View className={`flex-row items-center w-full`}>
              <Pressable
                className={`bg-[#30C04F] rounded-[22px] w-full py-[11px]`}
                onPress={onPressButton}>
                <Text className={`text-center text-white font-[700] text-[13px]`}>
                  {buttonText}
                </Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default RequestSentModal;
