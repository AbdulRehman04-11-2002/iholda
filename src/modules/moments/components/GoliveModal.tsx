import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';

type Props = {
  visible: boolean;
  onClose: any;
  modalHeading: string;
  modalText: string;
  buttonText?: string;
  buttonText1?: string;
  singleButtonText?: string;
  onPressButton?: any;
  onPressButton1?: any;
  onPressSingleButton?: any;
  buttonColor1?: string;
  buttonTextColor1?: string;
};

const GoliveModal = ({
  visible,
  onClose,
  modalHeading,
  modalText,
  buttonText,
  buttonText1,
  onPressButton,
  onPressButton1,
  singleButtonText,
  onPressSingleButton,
  buttonColor1,
  buttonTextColor1,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-[#3b3b3b] rounded-xl py-5 w-full"
          entering={SlideInDown}>
          <View className="justify-center items-center gap-10 w-full">
            <Text className={`tex-[17px] text-white`}>{modalHeading}</Text>
            <Text className={`text-[12px] leading-5 text-center text-white`}>{modalText}</Text>

            {singleButtonText ? (
              <View className={`flex-row items-center w-full`}>
                <TouchableOpacity
                  className={`bg-[#30C04F] rounded-[22px] w-full py-[11px]`}
                  onPress={onPressSingleButton}>
                  <Text className={`text-center text-white font-[700] text-[13px]`}>
                    {singleButtonText}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className={`flex-row items-center justify-around w-full`}>
                <Pressable
                  className={`bg-white rounded-[22px] w-[130px] py-[11px]`}
                  onPress={onPressButton}>
                  <Text className={`text-center text-black font-[700] text-[13px]`}>
                    {buttonText}
                  </Text>
                </Pressable>
                <Pressable
                  className={`rounded-[22px] w-[130px] py-[11px]`}
                  style={{ backgroundColor: buttonColor1 || '#30C04F' }}
                  onPress={onPressButton1}>
                  <Text
                    className={`text-center font-[700] text-[13px]`}
                    style={{ color: buttonTextColor1 || '#FFFFFF' }}>
                    {buttonText1}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default GoliveModal;
