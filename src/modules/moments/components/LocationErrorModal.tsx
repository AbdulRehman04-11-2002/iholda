import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import Button from '../../../components/Button';
import { text as themeText } from '../../../theme/text';

type Props = {
  visible: boolean;
  buttonText: string;
  text1: string;
  text2?: string;
  buttonCallback: any;
  closeModal?: any;
};

const LocationErrorMOdal = ({ visible, buttonText, text1, text2, buttonCallback }: Props) => {
  return (
    <Modal visible={visible} transparent>
      <TouchableOpacity className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className=" bg-white rounded-sm overflow-hidden w-full"
          entering={SlideInDown}>
          <TouchableOpacity activeOpacity={1} className=" px-6 py-2">
            <Text className={themeText({ type: 'b24', class: 'my-2' })} style={{ color: 'black' }}>
              {text1}
            </Text>
            {text2 ? (
              <Text
                className={themeText({
                  type: 'r18',
                  class: 'text-[#4D4D4D] font-Regular text-justify',
                })}
                style={{ color: 'black' }}>
                {text2}
              </Text>
            ) : null}
            <View className="justify-end flex-row w-full px-3 py-4">
              {buttonText ? (
                <TouchableOpacity onPress={buttonCallback}>
                  <Text className={themeText({ type: 'b18' })} style={{ color: 'black' }}>
                    {buttonText}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

export default LocationErrorMOdal;
