import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import AddUser from '../../../../assets/svg/AddUser.svg';
import { useNavigation } from '@react-navigation/native';
const Join2SaveModal = ({ visible, onClose, productData, selectedVariant }) => {
const navigation = useNavigation();
console.log(selectedVariant, 'join2save');
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/50">
        <View className="bg-white rounded-t-3xl p-6">
          {/* Close Button */}
       
          
   
          {/* Title */}
          <View className='flex-row  items-center mb-6'>
          <TouchableOpacity 
            onPress={onClose}
            className="mr-[24%] "
          >
            <Icon name='cross' size={40}/>
          </TouchableOpacity>
          <Text className="text-2xl font-semibold text-center ">
            Join2Save
          </Text>
          </View>
          {/* Discount Button */}
          <TouchableOpacity className="bg-[#035244] rounded-lg py-3 mx-10 mb-6">
            <Text className="text-[#FFD000] text-center font-bold text-2xl">
              Get 50% OFF
            </Text>
          </TouchableOpacity>

          {/* When Text */}
          <Text className="text-gray-500 text-center text-lg ">
            When
          </Text>
          <Text className="text-black text-center text-lg ">
            5 people
          </Text>
          <Text className="text-gray-500 text-center text-lg mb-6">
            Join you in buying this item
          </Text>

          {/* Circles */}
          <View className="flex-row justify-center mb-6 gap-2">
            {[...Array(5)].map((_, index) => (
              <AddUser />
            ))}
          </View>

          {/* Start Button */}
          <TouchableOpacity onPress={()=>{navigation.navigate('Join2SaveCartScreen',{productData,selectedVariant});
            onClose();
          }} className="bg-black py-3 mx-16 px-6 rounded-full mb-4">
            <Text className="text-white text-center font-semibold text-lg">
              Start Join2Save
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default Join2SaveModal;