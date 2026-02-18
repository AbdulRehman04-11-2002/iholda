import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { SendRequestModal } from './SendRequestModal';
const SellLiveModal = ({ isVisibleSellLiveModal, setIsVisibleSellLiveModal }: any) => {
  const [isVisible, setIsVisible] = React.useState(false);
  return (
    <Modal
      isVisible={isVisibleSellLiveModal}
      //   onBackdropPress={() => setIsVisible(false)}
      //   onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}>
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-[20px] w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="items-center w-full justify-center">
            <Text className="text-black text-[26.34px] font-bold tracking-wide">
              Sell on Live stream
            </Text>
            <Text className="text-black text-[18px] text-center my-10">
              Your account is not yet eligible for this feature.
            </Text>
            <TouchableOpacity
              onPress={() => setIsVisibleSellLiveModal(false)}
              className="bg-black rounded-xl w-1/2 py-4">
              <Text className="text-white text-center font-bold">CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <SendRequestModal isVisible={isVisible} setIsVisible={setIsVisible} />
    </Modal>
  );
};

export default SellLiveModal;
