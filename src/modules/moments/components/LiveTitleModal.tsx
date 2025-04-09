import { Keyboard, Modal, Pressable, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { text } from '../../../theme/text';
import React from 'react';

type Props = {
  visible: boolean;
  setIsVisible: any;
  liveTextValue: string;
  setLiveTextValue: any;
};

const LiveTitleModal = ({ visible, setIsVisible, liveTextValue, setLiveTextValue }: Props) => {
  const [textValue, setTextValue] = React.useState('');

  const handleDone = () => {
    Keyboard.dismiss();
    // Save the value to the state or perform any other actions needed
    console.log('Text input value:', textValue);
    setIsVisible(false);
  };
  return (
    <Modal
      visible={visible}
      // onRequestClose={}
      transparent>
      <View className="flex-1 justify-center items-center px-7 bg-black-o-50">
        <Animated.View
          className="px-2 py-4 bg-white rounded-xl w-full h-1/2"
          entering={SlideInDown}>
          <View className="border border-gray-300 h-full rounded-xl">
            <TextInput
              className='text-black'
              placeholder="Type here!"
              multiline
              value={liveTextValue}
              onChangeText={setLiveTextValue}
              onSubmitEditing={handleDone}
              returnKeyType="done"
              blurOnSubmit
              autoFocus
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default LiveTitleModal;
