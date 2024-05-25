import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../../theme/text';
import IncrementIcon from '../../../../../assets/svg/IncrementIcon.svg';

type Props = {
  visible: boolean;
  onClose: any;
  modalHeading: string;
  modalText: string;
  modalText2: string;
  modalText3: string;
  incrementText: string;
  modalText4: string;
  modalPara: string;
  buttonText: string;
  onPressButton: any;
};

const HarvestCapacityandSpeedModal = ({
  visible,
  onClose,
  modalHeading,
  modalText,
  modalText2,
  incrementText,
  modalText3,
  modalText4,
  modalPara,
  buttonText,
  onPressButton,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-[#3b3b3b] rounded-sm py-5 w-full"
          entering={SlideInDown}>
          <View className="w-full gap-5">
            <View className="w-full items-center">
              <Text className={text({ type: 'r16', class: 'text-white' })}>{modalHeading}</Text>
            </View>
            <View className="bg-[#4e4e4e] flex-row justify-between items-center px-5 py-4 rounded-full">
              <Text className={text({ type: 'r14', class: 'text-white' })}>{modalText}</Text>
              <View className="flex-row items-center">
                <Text className={text({ type: 'r12', class: 'text-white mr-1' })}>
                  {modalText2}
                </Text>
                <IncrementIcon />
                <Text className={text({ type: 'r12', class: 'text-[#00CF2D] ml-1' })}>
                  {incrementText}
                </Text>
              </View>
            </View>
            <View className="gap-2">
              <Text className={text({ type: 'r12', class: 'text-white' })}>{modalText3}</Text>
              <View className="bg-[#4e4e4e] flex-row justify-between items-center px-5 py-4 rounded-full">
                <Text className={text({ type: 'r14', class: 'text-white' })}>{modalText4}</Text>
              </View>
            </View>
            <Text className={text({ type: 'r10', class: 'text-white text-center' })}>
              {modalPara}
            </Text>
            <View className="items-center">
              <Pressable
                onPress={onPressButton}
                className="item-center bg-[#ff0000] px-20 py-3 rounded-full">
                <Text className={text({ type: 'r16', class: 'text-white text-center' })}>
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

export default HarvestCapacityandSpeedModal;
