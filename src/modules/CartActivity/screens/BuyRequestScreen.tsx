

import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import Wishlist from '../../../../assets/svg/Wishlist.svg'
const buyRequestData = [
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

const BuyRequestItem = ({ item }: any) => {
    const [expanded, setExpanded] = useState(false);
    return(
    <View className='flex-1 s bg-white rounded-xl shadow-md shadow-gray-500 border-[1px] border-gray-300 my-2 mx-3 items-start pt-2'>
  <View className="flex-row">
    <Image resizeMode='cover' source={{ uri: item.image }} className="w-[142px] h-full rounded-l-xl" />
    <View className="flex-1 px-3 py-3 justify-between">
      <Text className="text-black font-semibold">{item.name}</Text>
      <Text className="text-gray-500 text-xs">Price: {item.price}</Text>
      <Text className="text-gray-500 text-xs">Size: {item.size}</Text>
      <Text className="text-green-600 font-medium text-xs mt-3">{item.stockStatus}</Text>
      
    <View className="flex-row items-center justify-between mt-1 w-full">
        <TouchableOpacity className="flex-1 py-2 bg-[#EBEBEB] rounded-full mr-1">
            <Text className='text-black text-sm text-center'>Reject</Text>
        </TouchableOpacity>
        <TouchableOpacity className=" py-2 px-3 bg-[#FF3A3A] rounded-full ml-2">
            <Text className='text-white text-sm text-center'>Accept & Buy</Text>
        </TouchableOpacity>
    </View>    
    </View>
    
  </View>
  <View className="flex-row items-center mt-3 mx-3">
        <Image
          source={{ uri: item.image }} // Placeholder User Avatar
          className="w-10 h-10 rounded-full"
        />
        <Text className="ml-2 font-medium">@username</Text>
      </View>

      {/* Message Section */}
      <Text className="mt-2 text-gray-700  mx-3 mb-3">
        Hi, could you help me pay for this item? I am currently short of cash
        and I will need this item to ... <TouchableOpacity onPress={()=>setExpanded(!expanded)} className="text-blue-600"><Text>view all</Text></TouchableOpacity>
      </Text>
  </View>
  )
};

export default function BuyRequestScreen() {
  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={buyRequestData}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <BuyRequestItem item={item} />}
      />
    </View>
  );
}