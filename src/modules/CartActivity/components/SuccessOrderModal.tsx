import React, { useState } from 'react';
import { Modal, View, Text, Image, TouchableOpacity } from 'react-native';
import ShopifyBag from '../../../../assets/svg/ShopifyBag';

export default function SuccessModal({ visible, onClose, user }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="bg-white rounded-2xl p-6 pb-16 pt-12 w-80 items-center">
          <Text className="text-green-600 text-xl font-bold mb-2">
            Successful order
          </Text>
          <Text className="text-gray-600 text-center mb-8 text-xs">
            Yay, {user?.user?.userName}!{'\n'}
            Your order has been been successfully placed
          </Text>
          <View className='mb-8'>
          <ShopifyBag/>
          </View>
          
          <TouchableOpacity
            onPress={onClose}
            className="bg-black rounded-full px-12 py-3 w-full max-w-[260px] items-center justify-center"
          >
            <Text 
              className="text-white font-semibold text-xs text-center"
              numberOfLines={1}
            >
              Return to Home
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
