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
import Icons from '../../../components/Icons';
import { text as themeText } from '../../../theme/text';
import { useSelector } from 'react-redux';
import { modalSelector } from '../../../store/modal/modalSelectors';

type Props = {};

const DeletePostModal = ({}: Props) => {
  const {
    buttonText,
    buttonText2,
    visible,
    text1,
    text2,
    buttonCallback,
    buttonCallback2,
    closeModal,
  } = useSelector(modalSelector);
  const onClose = () => closeModal();
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent>
      <TouchableOpacity
        onPress={closeModal}
        className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className=" bg-white rounded-xl overflow-hidden w-full"
          entering={SlideInDown}>
          <TouchableOpacity activeOpacity={1} className="justify-center items-center p-4 py-5">
            <Text
              className={themeText({ type: 'm20', class: 'mt-4 mb-4 text-center' })}
              style={{ color: 'grey' }}>
              {text1}
            </Text>
            {text2 ? (
              <Text
                className={themeText({ type: 'r16', class: 'text-center text-[#4D4D4D]' })}
                style={{ color: 'grey' }}>
                {text2}
              </Text>
            ) : null}
            <View
              className={`px-6 ${
                buttonText2 ? 'justify-between px-2' : 'justify-center'
              } flex-row w-full pt-4`}>
              {buttonText ? (
                <Button
                  disabled={buttonText.toLowerCase() === 'loading'}
                  isLoading={buttonText.toLowerCase() === 'loading'}
                  type="ghost"
                  title={buttonText?.toUpperCase()}
                  customContainer="px-8 py-3 rounded-full bg-[#000000] mt-2 mb-2"
                  customTextClass="text-xs font-medium text-white"
                  onPress={buttonCallback}
                />
              ) : null}
              {buttonText2 ? (
                <Button
                  disabled={buttonText.toLowerCase() === 'loading'}
                  title={buttonText2?.toUpperCase()}
                  type="ghost"
                  customContainer="px-8 py-3 rounded-full bg-green-500 mt-2 mb-2"
                  customTextClass="text-xs font-medium text-white"
                  onPress={buttonCallback2}
                />
              ) : null}
            </View>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

export default DeletePostModal;
