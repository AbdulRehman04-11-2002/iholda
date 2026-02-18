import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Svg, Path, Circle } from 'react-native-svg';
import Box from '../../../../assets/svg/box.svg';
import Screen from '../../../components/Screen';

export default function GiftScreen() {
  const [selectedDelivery, setSelectedDelivery] = useState('home');

  return (
    <Screen background="#fff4d4" statusBarStyle="dark-content">
      <View className="flex-1 bg-[#fff4d4]">
        {/* Main content */}
        <View className="flex-1 items-center justify-center p-4">
          <View className="bg-[#fff4d4] rounded-2xl shadow-lg w-full max-w-md p-6 items-center">
            <Box />

            <Text className="text-red-600 text-xl font-bold mb-4">Congratulations @receiver!</Text>

            <Text className="text-gray-600 text-sm mb-6 text-center">
              @sendername has gifted you an item from your wish list.
            </Text>

            <Text className="text-black font-semibold mb-4">
              Choose how you would like to receive it
            </Text>

            <View className="w-full mb-6">
              <TouchableOpacity
                className={`p-4 border rounded-lg mb-4 flex-row items-center justify-between ${
                  selectedDelivery === 'home'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-[#fff4d4]'
                }`}
                onPress={() => setSelectedDelivery('home')}
              >
                <Text className="text-black">Home Delivery</Text>
                <View className="bg-white rounded-full">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center
                    ${selectedDelivery === 'home' ? 'border-black' : 'border-gray-300'}`}
                  >
                    {selectedDelivery === 'home' && <View className="w-3 h-3 rounded-full bg-black" />}
                  </View>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className={`p-4 border rounded-lg flex-row items-center justify-between ${
                  selectedDelivery === 'pickup'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-[#fff4d4]'
                }`}
                onPress={() => setSelectedDelivery('pickup')}
              >
                <Text className="text-black">Pickup from drop location</Text>
                <View className="bg-white rounded-full">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center
                    ${selectedDelivery === 'pickup' ? 'border-black' : 'border-gray-300'}`}
                  >
                    {selectedDelivery === 'pickup' && (
                      <View className="w-3 h-3 rounded-full bg-black" />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Bottom buttons */}
        <View className="p-4 bg-[#fff4d4] px-8 pb-12">
          <View className="flex-row w-full justify-between">
            <TouchableOpacity
              className="flex-1 p-3 mr-1 border border-black rounded-full"
              onPress={() => {
                /* Reject gift logic */
              }}
            >
              <Text className="text-black text-center">Reject Gift</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 ml-1 p-3 bg-black rounded-full"
              onPress={() => {
                /* Accept gift logic */
              }}
            >
              <Text className="text-white text-center">Accept Gift</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Screen>
  );
}
