import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';

export default function RequiredInfoModal({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white rounded-2xl p-6 w-80 items-center">
          <Text className="text-black text-xl font-bold mb-4">
            Required info
          </Text>
          <Text className="text-center text-black mb-6">
            You need to feel all the information above in order to place this order.
          </Text>
          <TouchableOpacity
            onPress={onClose}
            className="bg-black rounded-full px-8 py-3"
          >
            <Text className="text-white font-bold">CLOSE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}