import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Modal from 'react-native-modal';
import { useDispatch, useSelector } from 'react-redux';
import { hideMaintenanceModal } from '../../store/uiSlice';
import { useNavigation } from '@react-navigation/native';
import MaintenanceSvg from '../../../assets/svg/3207890_40796.svg';
import { CustomReferenceButton } from '../../modules/requestReference/components/CustomReferenceButton';

const MaintenanceModal = () => {
  const navigation = useNavigation();
  const { maintenanceModalVisible } = useSelector((state: any) => state.ui);
  const dispatch = useDispatch();
  const toggleModal = () => {
    dispatch(hideMaintenanceModal());
    navigation.navigate('Auth');
  };

  return (
    <Modal
      isVisible={maintenanceModalVisible}
      style={{ flex: 1, margin: 0, height: '100%' }}
      animationIn={'bounceInDown'}
      animationInTiming={900}
      animationOut={'bounceOutDown'}>
      <View className="bg-white p-8 rounded-lg shadow-lg flex-1 justify-center">
        <Text className="text-3xl font-bold mb-4 text-center text-black">Maintenance Mode</Text>
        <View className="h-[35%] my-8">
          <MaintenanceSvg />
        </View>
        <Text className="text-base mb-8 text-center text-black">
          We are currently performing maintenance. We apologize for the inconvenience and appreciate
          your patience. Please try again later.
        </Text>
        <CustomReferenceButton
          title="Close"
          onPress={toggleModal}
          customContainerClass={'bg-black border-0 w-[70%] self-center'}
          customTextClass={'text-white'}
        />
      </View>
    </Modal>
  );
};

export default MaintenanceModal;
