

import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Share from '../../../../assets/svg/shareArrow.svg'
const SavedData = [
  {
    id: '1',
    name: 'Beats Studio3 Wireless Noise Cancelling Over-Ear',
    price: '1500CFA',
    size: 'L',
    stockStatus: 'Still in stock',
    image: 'https://picsum.photos/200', // Replace with actual image URL
  },
  {
    id: '2',
    name: 'Beats Studio3 Wireless Noise Cancelling Over-Ear',
    price: '1500CFA',
    size: 'L',
    stockStatus: 'Still in stock',
    image: 'https://picsum.photos/200', // Replace with actual image URL
  },
];

const SavedItem = ({ item }: any) => (
  <View className="flex-row bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-center">
    <Image resizeMode='cover' source={{ uri: item.image }} className="w-36 h-full rounded-lg" />
    <View className="flex-1 px-3 py-3">
      <Text className="text-black font-semibold">{item.name}</Text>
      <Text className="text-gray-500">Price: {item.price}</Text>
      <Text className="text-gray-500">Size: {item.size}</Text>
      <Text className="text-green-600 font-medium text-xs mt-1">{item.stockStatus}</Text>
      <View className="flex-row items-center justify-between ">
      <TouchableOpacity className="py-1 px-3 bg-[#000000] rounded-full">
        <Icon name='bookmark' color={'white'} size={16}/>
      </TouchableOpacity>
      <View className='flex-row space-x-1'>
      <TouchableOpacity className="p-2 px-3 bg-gray-200 rounded-full">
        <Text>Add to Cart</Text>
      </TouchableOpacity>
      <TouchableOpacity >
        <Share />
      </TouchableOpacity>
      </View>
    </View>
    </View>
    
  </View>
);

export default function SavedScreen() {
  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={SavedData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <SavedItem item={item} />}
      />
    </View>
  );
}