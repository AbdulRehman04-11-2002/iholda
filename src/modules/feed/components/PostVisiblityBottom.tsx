import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import Modal from 'react-native-modal';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  visibility: string;
  setVisiblity: (v: string) => void;
  onPressTo: () => void;
}

export default function PostVisiblityBottom({
  isVisible,
  setIsVisible,
  visibility,
  setVisiblity,
  onPressTo,
}: Props) {
  const options = [
    { value: 'Everyone', label: 'Everyone' },
    { value: '/To', label: 'To' },
  ];

  const onPressOption = (value: string) => {
    if (value === '/To') {
      setIsVisible(false);
      setTimeout(onPressTo, 0);
      return;
    }

    setVisiblity(value);
    setIsVisible(false);
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      onSwipeComplete={() => setIsVisible(false)}
      swipeDirection={['down']}
      style={styles.modal}>
      <View style={styles.modalContent}>
        <View style={styles.grabber} />

        <Text className="text-black text-center w-full text-[12px] font-medium">
          Choose who will see this post
        </Text>

        {options.map(({ value, label }) => (
          <TouchableOpacity
            key={value}
            className="bg-[#F1F1F1] flex-row py-3 rounded-full px-4 justify-between mt-4"
            onPress={() => onPressOption(value)}>
            <Text className="text-[#494949] font-medium">{label}</Text>
            <View style={styles.radioOuter}>
              <View
                style={[
                  styles.radioInner,
                  { backgroundColor: visibility !== value ? 'transparent' : '#000000' },
                ]}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  grabber: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
    alignSelf: 'center',
    marginBottom: 10,
  },
  radioOuter: {
    borderColor: '#000000',
    width: 20,
    height: 20,
    borderRadius: 15,
    borderWidth: 2,
    padding: 3,
  },
  radioInner: {
    height: '100%',
    width: '100%',
    borderRadius: 100,
  },
});
