import { Image, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';

type Props = {
  visible: boolean;
  setIsVisible: any;
};

const LiveFolowModal = ({ visible, setIsVisible }: Props) => {
  return (
    <Modal visible={true} onRequestClose={setIsVisible} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center px-4 py-8 bg-[#3b3b3b] rounded-xl w-full"
          entering={SlideInDown}>
          <View className="w-full items-center justify-center">
            <View className="flex-row items-center gap-[7px] w-full">
              <Image
                className="w-[88px] h-[88px]"
                source={require('../../../../assets/images/girl-imag-1.png')}
              />
              <View className="">
                <Text className="text-[17px] mb-[11px] fpnt-[700] text-white">Username</Text>
                <Text className="text-[12px] text-white w-[80%]">
                  Follow the creator to get notified anytime they go live
                </Text>
              </View>
            </View>
            <TouchableOpacity className="bg-[#30C04F] mt-[45px] rounded-[22px] w-[242px] py-[11px] items-center justify-center">
              <Text className="text-white text-[13px] font-[700]">Follow</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default LiveFolowModal;
