import { Image, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';

type Props = {
  visible: boolean;
  setIsVisible: any;
  heading: string;
  para: string;
  buttonText: string;
  buttontext2?: string;
  button2?: boolean;
  onpress?: any;
  onpress2?: any;
};

const CreatorErrorModal = ({
  visible,
  setIsVisible,
  heading,
  para,
  buttonText,
  buttontext2,
  button2,
  onpress,
  onpress2,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={setIsVisible} transparent>
      <View className="flex-1 justify-center items-center bg-black-o-50 ">
        <Animated.View
          className="justify-center items-center py-[31px] bg-[#fff] rounded-xl w-full"
          entering={SlideInDown}>
          <View className="gap-[24px] items-center">
            <Text className="font-medium text-[24px] text-black">{heading}</Text>
            <Text className="font-Regular text-[16px] px-[70px] text-[#616161] text-center">
              {para}
            </Text>
            <View>
              {!button2 ? (
                <TouchableOpacity
                  onPress={onpress}
                  className="bg-[#00A3FF] rounded-[11.97px] px-[60px] py-[13.97px]"
                >
                  <Text className="font-bold text-[15.56px] tracking-[1.29px] text-white uppercase">
                    {buttonText}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View className="flex-row items-center gap-[24px]">
                  <TouchableOpacity
                    onPress={onpress2}
                    className="bg-[#F4F4F4]  items-center justify-center rounded-[11.97px] px-[60px] py-[13.97px]">
                    <Text className="font-bold text-[12px] uppercase tracking-[1.29px] text-[#848484]">
                      {buttontext2}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={onpress}
                    className="bg-[#00A3FF] items-center justify-center rounded-[11.97px] px-[39px] py-[13.97px]">
                    <Text className="font-bold text-[12px] uppercase tracking-[1.29px] text-white">
                      {buttonText}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default CreatorErrorModal;
