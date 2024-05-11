import { Alert, ScrollView, Text, View } from 'react-native';
import Button from '../../../components/Button';
import ErrorModal from '../../../components/ErrorModal';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import { CashAndPointsFixture } from '../../../utils/fixtures';

import AddedPlasticInformationLabel from '../components/AddedPlasticInformationLabel';
import AddedPlasticInformationStats from '../components/AddedPlasticInformationStats';
import AddedPlasticTotalInformation from '../components/AddedPlasticTotalInformation';
import RatioBar from '../components/RatioBar';
import ResultBarCashAndPoints from '../components/ResultBarCashAndPoint';
import { usePlasticConfirmationActions } from '../hooks/usePlasticConfirmationActions';
import CustomErrorModal from '../../../components/ErrorModal/errorModal';
import { DeleteLinkIcon } from '../../../../assets/referralGift';
import AppModal from '../../../components/AppModal';
import { useState } from 'react';
import AppModalSingleBtn from '../../../components/AppModalSingleBtn';
import { useNavigation, useRoute } from '@react-navigation/native';
import Api from '../../../services/Api';
import { usePlasticInformation } from '../hooks/usePlasticInformation';

const PlasticConfirmationScreen = () => {
  const { params } = useRoute<any>();
  const { plasticId } = params || {};
  const navigation: any = useNavigation();
  const {
    isLoading,
    totalPrice,
    totalPlastic,
    onPressRatio,
    errorMessage,
    addedPlastics,
    selectedRatio,
    onPressConfirm,
    modalVisible,
    modalClose,
    modalText,
    getTotalCp,
  }: any = !!plasticId ? usePlasticInformation() : usePlasticConfirmationActions() || {};

  const [deleteModalVisible, setdeleteModalVisible] = useState<boolean>(false);
  const [deleteCloseModalVisible, setdeleteCloseModalVisible] = useState<boolean>(false);

  const handleDelete = async () => {
    console.log('🚀 ~ }:any=!!plasticId?usePlasticInformation ~ plasticId:', plasticId);
    try {
      console.log('🚀 ~ PlasticConfirmationScreen ~ plasticId:', plasticId);
      const res: any = await Api.deletePlastic(plasticId);
      console.log('🚀 ~ handleDelete ~ res:', res);
      if (res?.statusCode === 200) {
        setdeleteModalVisible(false);
        setdeleteCloseModalVisible(true);
      }
    } catch (error: any) {
      console.log('🚀 ~ handleDelete ~ error:', JSON.parse(error?.message)?.message);
      setdeleteModalVisible(false);
      Alert.alert(JSON.parse(error?.message)?.message);
    }
  };

  const handleDeleteModal = () => {
    if (plasticId) {
      setdeleteModalVisible(true);
    }
  };

  const handleDeleteClose = () => {
    setdeleteModalVisible(false);
    navigation.navigate('ProfileStack', {
      screenName: 'Profile',
      depositModalVisible: 'true',
    });
  };
  return (
    <View className="bg-milkWhite px-7 flex-1">
      <Header
        showBackIcon
        title="Confirmation"
        rightComponent={!!plasticId && DeleteLinkIcon()}
        onPressRight={handleDeleteModal}
      />
      <ScrollView className="flex-1 my-6" showsVerticalScrollIndicator={false}>
        <AddedPlasticInformationLabel />
        {addedPlastics.map(plastic => (
          <AddedPlasticInformationStats key={plastic._id} plastic={plastic} />
        ))}
        <AddedPlasticTotalInformation totalPlastic={totalPlastic} totalPrice={totalPrice} />
        <View>
          <Text
            className={text({
              type: 'r12',
              class: 'text-center text-black-o-70. mb-8',
            })}>
            Choose how you want to split your reward between cash and community points
          </Text>
        </View>
        <View>
          {CashAndPointsFixture.map(item => (
            <RatioBar
              key={item.id}
              cash={item.cash}
              point={item.point}
              customContainerClass="mb-4"
              onPressRatio={() => onPressRatio(item)}
              isSelected={selectedRatio?.id === item.id}
            />
          ))}
        </View>
        <ResultBarCashAndPoints
          totalPrice={totalPrice}
          totalCp={getTotalCp()}
          cash={selectedRatio?.cash}
          point={selectedRatio?.point}
        />
        <Button
          title="Confirm"
          disabled={isLoading}
          isLoading={isLoading}
          onPress={onPressConfirm}
          customContainer="self-center px-12 mt-7 mb-4"
        />
      </ScrollView>
      <ErrorModal errorText={errorMessage} />
      <CustomErrorModal
        visible={modalVisible}
        errorText={modalText}
        onClose={modalClose}
        buttonTitle="CLOSE"
      />
      <AppModalSingleBtn
        btnTxt="Delete"
        visible={deleteModalVisible}
        setVisible={setdeleteModalVisible}
        onPressBtn={handleDelete}
        text={'Are you sure you want to delete plastic deposit?'}
        heading={'Delete pending deposit'}
      />
      <AppModalSingleBtn
        btnTxt="Close"
        visible={deleteCloseModalVisible}
        setVisible={setdeleteCloseModalVisible}
        onPressBtn={() => {
          setdeleteCloseModalVisible(false);
          navigation.navigate('Profile');
        }}
        // text={''}
        heading={'Pending deposit deleted'}
      />
    </View>
  );
};

export default PlasticConfirmationScreen;
