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
            <Text
              className={themeText({ type: 'b30', class: 'mt-4 mb-4' })}
              style={{ color: 'black' }}>
              {text1}
            </Text>
            {text2 ? (
              <Text
                className={themeText({ type: 'r20', class: 'text-[#4D4D4D]' })}
                style={{ color: 'black' }}>
                {text2}
              </Text>
            ) : null}
            <View className="justify-end flex-row w-full px-6 py-4">
              {buttonText ? (
                <TouchableOpacity onPress={buttonCallback}>
                  <Text className={themeText({ type: 'b20' })} style={{ color: 'black' }}>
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
