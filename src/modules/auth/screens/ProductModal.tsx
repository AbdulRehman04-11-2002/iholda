import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, Pressable } from 'react-native';

import ArrowDown from '../../../../assets/svg/ArrowDown.svg';
import Bag from '../../../../assets/svg/Bag.svg';
import AntIcon from 'react-native-vector-icons/AntDesign'
import Favourite from '../../../../assets/svg/Favourite';
import Icon from 'react-native-vector-icons/Entypo';
const ProductModal = ({ visible, onClose, product }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('L');
  const [selectedColor, setSelectedColor] = useState('Green');
  
  const sizes = ['S', 'M', 'L', 'XL'];
  const colors = ['White', 'Black', 'Green', 'Red', 'Blue'];

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center bg-black/50">
          {/* Header */}
          <View className="p-4 flex-row justify-between items-center mt-4 ">
            <TouchableOpacity onPress={onClose} className="rounded-full p-1 bg-gray-500 opacity-80">
            <AntIcon name='close' size={35} color={'white'} />
            </TouchableOpacity>
            <TouchableOpacity className="p-2">
            <Bag />
            </TouchableOpacity>
          </View>

          {/* Product Image */}
          <View className="bg-white rounded-3xl pt-4 mx-6">
          <View className="px-2 mb-2 relative">
            <Image
              source={{ uri: product?.image || 'https://picsum.photos/200' }}
              className="w-full h-56 rounded-xl"
              resizeMode="cover"
            />
            <TouchableOpacity className="absolute right-2 top-2 rounded-lg p-2">
              <ArrowDown/>
            </TouchableOpacity>
          </View>

          {/* Product Details */}
          <View className="px-6">
            {/* Name and Price */}
            <View className="flex-row justify-between items-center mb-1">
              <Text className="text-lg font-medium text-black flex-1">
                {product?.name || 'Item name here'}
              </Text>
              <Text className="text-lg font-bold text-black">
                {product?.price || '1500'}CFA
              </Text>
            </View>

            {/* Quantity Selector */}
            <View className="flex-row items-center justify-end mb-2 -mx-2">
              <TouchableOpacity 
                onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
              >
               <Icon name='circle-with-minus' size={25} />
              </TouchableOpacity>
              <Text className="mx-1 text-lg">{quantity}</Text>
              <TouchableOpacity 
                onPress={() => setQuantity(quantity + 1)}
                className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
              >
              <Icon name='circle-with-plus' size={25} />
              </TouchableOpacity>
            </View>

            {/* Size Selection */}
            
            <View className="flex-row mb-3 items-center">
            <Text className="text-lg text-gray-400 mr-2">Size:</Text>
              {sizes.map((size) => (
                <TouchableOpacity
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  className={`mr-1 w-8 h-8 rounded-lg items-center justify-center ${
                    selectedSize === size ? 'bg-green-700' : 'bg-gray-100'
                  }`}
                >
                  <Text className={`${selectedSize === size ? 'text-white' : 'text-black'} font-medium`}>
                    {size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Color Selection */}
           
            <View className="flex-row flex-wrap mb-8 items-center">
            <Text className="text-lg text-gray-400 mr-2">Colour:</Text>
              {colors.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setSelectedColor(color)}
                  className={`mr-1 mb-2 px-3 py-1 rounded-lg ${
                    selectedColor === color ? 'bg-green-700' : 'bg-gray-100'
                  }`}
                >
                  <Text className={`${selectedColor === color ? 'text-white' : 'text-black'} font-medium`}>
                    {color}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
     </View>
     </View>
            {/* Bottom Buttons */}
            <View className="flex-row p-3 mt-auto bg-white mx-3 mb-4 rounded-full">
            <TouchableOpacity className="px-2 border-[#FF04F2] border-[1px] mr-2 py-2 rounded-full items-center">
          <Favourite height={20} width={20} bgColor='white' borderColor='#FF04F2' innerColor='#FF04F2'/>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 bg-gray-200 mr-2 py-2 rounded-full items-center">
          <Text>Add to cart</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 bg-red-500 ml-2 py-2 rounded-full items-center">
          <Text className="text-white">Order now</Text>
        </TouchableOpacity>
            </View>
         
       
      </View>
    </Modal>
  );
};

export default ProductModal;