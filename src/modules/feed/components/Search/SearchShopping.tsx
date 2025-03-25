import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList } from 'react-native';
// import { Icon } from 'react-native-vector-icons/Icon';
import Icon from 'react-native-vector-icons/FontAwesome';
import EntypoIcon from 'react-native-vector-icons/Entypo';
interface Product {
    item: any
    onPress: () => void;
    setModalVisible: any;
    }

export const SearchShopping = ({ item,setModalVisible,onPress }: Product) => {
  return (
    <TouchableOpacity onPress={onPress} className="w-[49%] bg-white rounded-lg mb-4 overflow-hidden">
      {/* Product Image Container */}
      <View className="relative">
        <Image 
          source={{ uri: item.image ?? 'https://picsum.photos/200'  }}
          className="w-full h-64 rounded-t-lg"
        />
        {/* Rating Badge */}
        <View className="absolute top-2 right-2 bg-white/80 px-2 py-1 rounded-full flex-row items-center">
          <Text className="text-sm font-medium">{item.rating}</Text>
          {/* <Icon name="star" size={12} color="#FFD700" className="ml-1" /> */}
        </View>
        {/* Search Icon */}
        <TouchableOpacity 
          className="absolute bottom-2 right-2  p-2 rounded-full"
          onPress={() => setModalVisible(true)}
        >
          <Icon name='search-plus' size={25} color={'#000'}/>
        </TouchableOpacity>
      </View>

      {/* Product Details */}
      <View className="p-2">
        <Text className="text-sm font-medium  text-gray-800" numberOfLines={2}>
          {item.name}
        </Text>
        <View className="flex-row justify-between items-center">
          <Text className="text-red-500 font-bold">
            {item.price}cfa
          </Text>
          <TouchableOpacity 
            className="bg-[#035244] rounded-full p-[1.5px] items-center justify-center"
          >
            <EntypoIcon name="plus" size={20} color="#FFD000" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

