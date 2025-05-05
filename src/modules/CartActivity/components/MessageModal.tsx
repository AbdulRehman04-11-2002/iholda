import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, Button } from 'react-native';

export default function MessageModal ({ visible, onClose, setMessageModalNo })  {
  const [message, setMessage] = useState('');

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40 justify-center items-center">
        <View className="bg-white w-11/12 max-w-md rounded-2xl p-5">
          <Text className="text-xl font-semibold text-center">Add message</Text>
          <Text className="text-sm text-red-500 italic text-center mb-4">(optional)</Text>

          <TextInput
            placeholder="Write a message"
            value={message}
            onChangeText={setMessage}
            className="border border-gray-300 rounded-xl px-4 py-3 text-base mb-4"
            multiline
          />

          <TouchableOpacity
            className="bg-black py-3 rounded-full"
            onPress={() => {
            setMessageModalNo(2)
              onClose();
            }}
          >
            <Text className="text-white text-center font-medium">
              Confirm friend pay
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};