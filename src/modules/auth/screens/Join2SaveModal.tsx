import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import Icon from 'react-native-vector-icons/Entypo';
import AddUser from '../../../../assets/svg/AddUser.svg';
import { useNavigation } from '@react-navigation/native';
import Screen from '../../../components/Screen';
const Join2SaveModal = ({
  visible,
  onClose,
  productData,
  selectedVariant,
  joinToSaveId,
  join2SaveGroupData,
}: any) => {
  const navigation = useNavigation();
  console.log(selectedVariant, 'join2save');
  console.log(join2SaveGroupData, 'join2save group data');
  // Extract discount and condition from available API shapes
  const normalizedJoin2SaveGroup =
    Array.isArray(join2SaveGroupData) && join2SaveGroupData.length > 0
      ? join2SaveGroupData[0]
      : Array.isArray(join2SaveGroupData?.joinToSave) && join2SaveGroupData.joinToSave.length > 0
      ? join2SaveGroupData.joinToSave[0]
      : join2SaveGroupData;

  const discountSource =
    normalizedJoin2SaveGroup?.product?.discount ||
    normalizedJoin2SaveGroup?.discount ||
    productData?.join2save ||
    {};

  const discount = Number(discountSource?.discount ?? 0);
  const condition = String(discountSource?.condition ?? '2p');

  // Parse condition (e.g., "2p" means 2 people)
  const parsePeopleCount = (conditionStr: string): number => {
    // Remove 'p' and convert to number, default to 2 if invalid
    const match = conditionStr.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 2;
  };

  const peopleCount = parsePeopleCount(condition);
  const resolvedJoinToSaveId = joinToSaveId ?? normalizedJoin2SaveGroup?._id ?? null;

  return (
    <Screen statusBarStyle="dark-content">
      <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            {/* Close Button */}

            {/* Title */}
            <View className="flex-row  items-center mb-6">
              <TouchableOpacity onPress={onClose} className="mr-[24%] ">
                <Icon name="cross" size={40} />
              </TouchableOpacity>
              <Text className="text-2xl font-semibold text-center ">Join2Save</Text>
            </View>
            {/* Discount Button */}
            <TouchableOpacity className="bg-[#035244] rounded-lg py-3 mx-10 mb-6">
              <Text className="text-[#FFD000] text-center font-bold text-2xl">
                Get {discount}% OFF
              </Text>
            </TouchableOpacity>

            {/* When Text */}
            <Text className="text-gray-500 text-center text-lg ">When</Text>
            <Text className="text-black text-center text-lg ">
              {peopleCount} {peopleCount === 1 ? 'person' : 'people'}
            </Text>
            <Text className="text-gray-500 text-center text-lg mb-6">
              Join you in buying this item
            </Text>

            {/* Circles */}
            <View className="flex-row justify-center mb-6 gap-2">
              {[...Array(peopleCount)].map((_, index) => (
                <AddUser key={index} />
              ))}
            </View>

            {/* Start Button */}
            <TouchableOpacity
              onPress={() => {
                (navigation as any).navigate('Join2SaveCartScreen', {
                  productData,
                  selectedVariant,
                  joinToSaveId: resolvedJoinToSaveId,
                });
                onClose();
              }}
              className="bg-black py-3 mx-16 px-6 rounded-full mb-4"
            >
              <Text className="text-white text-center font-semibold text-lg">Start Join2Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </Screen>
  );
};

export default Join2SaveModal;
