import { Image, Modal, Pressable, Text, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';
import Toast from 'react-native-toast-message';
import { setChannelName, setStreamToken } from '../../../store/golive';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';


type Props = {
  visible: boolean;
  onClose: any;
  modalHeading: string;
  modalText: string;
  modalText2?: string;
  buttonText?: string;
  buttonText1?: string;
  onPressButton?: any;
  onPressButton1?: any;
  singleButton?: any;
  singleButtonText?: string;
  singleButtononPress?: any;
  image1:any;
  image2:any
};

const JoinLiveModal = ({
  visible,
  onClose,
  modalHeading,
  modalText,
  modalText2,
  buttonText,
  buttonText1,
  onPressButton,
  onPressButton1,
  singleButton,
  singleButtonText,
  singleButtononPress,
  image1,
  image2,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-[#3b3b3b] rounded-xl py-5 w-full"
          entering={SlideInDown}>
          <View className="justify-center items-center w-full">
            <Text className={`text-[17px] text-white`}>{modalHeading}</Text>
            <View className="flex-row items-center py-[32px]">
              <Image
                className="w-[59px] h-[59px] rounded-full absolute -right-5"
                source={{uri:image1}}
              />
              <Image
                className="w-[59px] h-[59px] rounded-full relative -left-5"
                source={{uri:image2}}
              />
            </View>
            <View className="">
              <Text className={`text-[10px] leading-5 text-center text-white`}>{modalText}</Text>
              {modalText2 && (
                <Text className={`text-[10px] leading-5 text-center text-white`}>{modalText2}</Text>
              )}
            </View>

            <View className={`flex-row items-center justify-around w-full mt-[14px]`}>
              {!singleButton ? (
                <>
                  <Pressable
                    className={`bg-white rounded-[22px] w-[130px] py-[11px]`}
                    onPress={onPressButton}>
                    <Text className={`text-center text-black font-[700] text-[13px]`}>
                      {buttonText}
                    </Text>
                  </Pressable>
                  <Pressable
                    className={`bg-[#30C04F] rounded-[22px] w-[130px] py-[11px]`}
                    onPress={onPressButton1}>
                    <Text className={`text-center text-white font-[700] text-[13px]`}>
                      {buttonText1}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <Pressable
                  className={`bg-[#30C04F] py-[11px] justify-center items-center rounded-[22px] w-full`}
                  onPress={singleButtononPress}>
                  <Text className={`text-center text-white text-[13px] font-[700]`}>
                    {singleButtonText}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default JoinLiveModal;
function dispatch(arg0: { payload: any; type: "goLive/setChannelName"; }) {
  throw new Error('Function not implemented.');
}

