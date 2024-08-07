import React, { useState } from 'react';
import { Text, TouchableOpacity, View, FlatList } from 'react-native';
import Modal from 'react-native-modal';
import Cowrie from '../../../../assets/svg/Cowrie.svg';
import { sH, sW } from '../../../utils/helpers';

const ReachargeSheet = ({ isVisibleRechargeSheet, setIsVisibleRechargeSheet }: any) => {
  const [selectedItem, setSelectedItem] = useState(null);

  const data = [
    { id: 1, cowries: 20, amount: '420' },
    { id: 2, cowries: 70, amount: '1,427' },
    { id: 3, cowries: 120, amount: '2,520' },
    { id: 4, cowries: 180, amount: '3,780' },
    { id: 5, cowries: 250, amount: '5,250' },
    { id: 6, cowries: 380, amount: '7,980' },
    { id: 7, cowries: 420, amount: '8,820' },
    { id: 8, cowries: 500, amount: '10,500' },
    { id: 9, cowries: 650, amount: '13,650' },
  ];

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      style={{ width: sW / 3 - 12, height: sW / 3 - 40, marginBottom: 5 }}
      onPress={() => setSelectedItem(item.id)}>
      <View
        className={`flex-1 m-1.5 p-2.5 rounded-lg border ${
          selectedItem === item.id ? 'border-[#03A9F4] border-2' : 'border-gray-200'
        } bg-white items-center`}>
        <View className="flex-row items-center mb-1 self-center">
          <Cowrie width={30} height={30} />
          <Text className="text-gray-700 text-center text-sm">{item.cowries}</Text>
        </View>
        <Text className="text-gray-400 text-center text-xs">NGN {item.amount}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal
      backdropColor="transparent"
      isVisible={isVisibleRechargeSheet}
      style={{ justifyContent: 'flex-end', margin: 0 }}
      onBackdropPress={() => setIsVisibleRechargeSheet(false)}
      onBackButtonPress={() => setIsVisibleRechargeSheet(false)}>
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-5 w-full rounded-t-xl h-2/3">
          <View className="flex-row justify-center w-full">
            <Text className="text-black text-sm font-bold">Recharge</Text>
          </View>
          <Text className="text-gray-600 mt-3 text-xs">Balance: 0 Cowries</Text>
          <FlatList
            data={data}
            showsVerticalScrollIndicator={false}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            numColumns={3}
            onEndReachedThreshold={0.7}
            contentContainerStyle={{ paddingBottom: 40 }}
          />
          <TouchableOpacity
            onPress={() => setIsVisibleRechargeSheet(false)}
            className="bg-green-500 h-11 rounded-lg justify-center mt-3 mb-5">
            <Text className="text-white text-center font-bold">Recharge</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ReachargeSheet;
