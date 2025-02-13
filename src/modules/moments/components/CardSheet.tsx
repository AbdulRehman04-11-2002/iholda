import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View, Image } from 'react-native';
import Modal from 'react-native-modal';
import ReachargeSheet from './RechargeSheet';

const CardSheet = ({ isVisibleCardSheet, setIsVisibleCardSheet ,onClose}: any) => {
  // const [isVisibleRechargeSheet, setIsVisibleRechargeSheet] = React.useState(false);


  return (
    <>
      <Modal
        isVisible={isVisibleCardSheet}
        onBackdropPress={() => setIsVisibleCardSheet(false)}
        onBackButtonPress={() => setIsVisibleCardSheet(false)}
        style={{ justifyContent: 'flex-end', margin: 0 }}
      >
        <View className="flex-1 justify-end items-center m-0">
          <View className="bg-white pt-2.5 w-full rounded-t-xl h-2/5">
            <Image
              style={{ alignSelf: 'center', width: '95%', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
              source={require('../../../../assets/images/giftyourfriend.png')}
            />
            <Text className="text-center font-bold text-black mt-6 mb-1.5" style={{ fontSize: 14 }}>
              You are currently out of Cowries
            </Text>
            <Text className="text-center text-red-600" style={{ fontSize: 12 }}>
              Low Balance: <Text className="text-gray-600">0 Cowries</Text>
            </Text>
            <Text className="text-center text-gray-600 mt-6 mb-2.5 mx-20" style={{ fontSize: 14 }}>
              Top up your cowries to enable you gift your friends.
            </Text>
            <TouchableOpacity
              onPress={()=>onClose()}
              className="mx-2.5 bg-green-700 py-3 rounded-lg justify-center mt-auto mb-5"
            >
              <Text className="text-center font-bold text-white">Recharge</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default CardSheet;
