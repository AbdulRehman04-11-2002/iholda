import { Keyboard, TextInput, View } from 'react-native';
import React from 'react';
import Modal from 'react-native-modal';

type Props = {
  visible: boolean;
  setIsVisible: (v: boolean) => void;
  liveTextValue: string;
  setLiveTextValue: (v: string) => void;
};

const LiveTitleModal = ({ visible, setIsVisible, liveTextValue, setLiveTextValue }: Props) => {
  const handleDone = () => {
    Keyboard.dismiss();
    setIsVisible(false);
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      animationIn="slideInDown"
      hideModalContentWhileAnimating
      backdropOpacity={0.5}
      style={{
        margin: 0,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Modal Card */}
      <View className="bg-white rounded-xl w-[80%] h-[40%] px-3 py-4">
        <View className="border border-gray-300 h-full rounded-xl">
          <TextInput
            className="text-black"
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
      </View>
    </Modal>
  );
};

export default LiveTitleModal;
