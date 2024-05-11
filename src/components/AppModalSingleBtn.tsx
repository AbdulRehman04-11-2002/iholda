import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import Button from '../components/Button';
import { text as themeText } from '../theme/text';

type Props = {
  visible: boolean;
  setVisible: (value: boolean) => void;
  btnTxt?: string;
  text?: string;
  heading?: string;
  onPressBtn?: () => void;
};

const AppModalSingleBtn = ({
  visible,
  setVisible,
  btnTxt = 'Ok',
  text,
  onPressBtn,
  heading,
}: Props) => {
  const onClose = () => setVisible(false);
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="justify-center items-center p-4 bg-white rounded-xl py-5 w-full"
          entering={SlideInDown}>
          {heading && (
            <Text
              className={themeText({ type: 'b20', class: `mt-4 text-center ${!text && 'mb-8'}` })}
              style={{ color: 'grey' }}>
              {heading}
            </Text>
          )}
          {text && (
            <Text
              className={themeText({ type: 'r14', class: 'mt-4 mb-7 text-center' })}
              style={{ color: 'grey' }}>
              {text}
            </Text>
          )}
          <View className="justify-between px-6">
            <Button
              type="ghost"
              title={btnTxt?.toUpperCase()}
              customContainer="px-4 py-2 rounded-xl bg-[#000]"
              customTextClass="text-xs font-medium color-[#fff]"
              onPress={onPressBtn}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default AppModalSingleBtn;
