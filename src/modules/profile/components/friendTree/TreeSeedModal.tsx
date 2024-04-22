import { Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../../theme/text';

type Props = {
  visible: boolean;
  onClose: any;
  modalHeading: string;
  modalText: string;
  buttonText: string;
  buttonText1: string;
  onPressButton: any;
  onPressButton1: any;
};

const TreeSeedModal = ({
  visible,
  onClose,
  modalHeading,
  modalText,
  buttonText,
  buttonText1,
  onPressButton,
  onPressButton1,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-[#3b3b3b] rounded-xl py-5 w-full"
          entering={SlideInDown}>
          <View className="justify-center items-center gap-10 w-full">
            <Text className={`${text({ type: 'r16' })} text-[#9b9b9b]`}>{modalHeading}</Text>
            <Text className={`${text({ type: 'r12' })} text-center text-[#9b9b9b]`}>
              {modalText}
            </Text>

            <View className={`flex-row items-center justify-around w-full`}>
              <Pressable className={`bg-white py-2 px-8 rounded-full`} onPress={onPressButton}>
                <Text className={`text-center text-black font-[700]`}>{buttonText}</Text>
              </Pressable>
              <Pressable className={`bg-[#ff0000] py-2 px-8 rounded-full`} onPress={onPressButton1}>
                <Text className={`text-center text-white font-[700]`}>{buttonText1}</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default TreeSeedModal;
