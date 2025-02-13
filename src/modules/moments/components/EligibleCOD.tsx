import React from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import Smiley from '../../../../assets/svg/Smiley.svg';

const EligibleCOD = ({ modalVisible, setModalVisible }:any) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={modalVisible}
      onRequestClose={() => {
        setModalVisible(false);
      }}>
      <View style={{flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)'}}>
        <View className="w-[90%] bg-white rounded-2xl px-7 py-6 items-center shadow-lg">
          <Text className="text-base mb-2.5 font-normal text-[#6E6E6E] text-center">
            You do not have the required community points (500CP) to enable cash on delivery.
          </Text>
          <Smiley width={120} height={120} />
          <TouchableOpacity
            className="bg-black p-2.5 rounded-2xl w-full mt-2.5"
            onPress={() => setModalVisible(false)}>
            <Text className="text-white text-base text-center font-medium">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default EligibleCOD;
