import {
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native'
import React, { useEffect, useState } from 'react'
import AntDesign from 'react-native-vector-icons/AntDesign'
import { sW } from '../../../utils/helpers';
import { SPACING } from '../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import PillBtn from '../components/PillBtn';
import { RootState } from '../../../store/store';
import { setLiveOrderDeliveryAddress } from '../../../store/shopping/checkoutslice';

const DeliveryAddress = ({ route }) => {
  const navigation: any = useNavigation();
  const dispatch = useDispatch();
  const [selectedId, setSelectedId] = useState(null);
  const liveOrderAddress = useSelector(
    (state: RootState) => state.checkout.liveOrderDraft.deliveryAddress
  );
  // State for managing all address fields
  const [addressData, setAddressData] = useState({
    addressLine1: '',
    postalCode: '',
    townCity: '',
    phoneNumber: ''
  });

  // Check if we have existing address data for editing
  useEffect(() => {
    const existingAddress = route?.params?.existingAddress ?? liveOrderAddress;
    if (existingAddress) {
      setAddressData(existingAddress);
    }
  }, [route?.params?.existingAddress, liveOrderAddress]);

  // Handle changes to any address field
  const handleAddressChange = (field, value) => {
    setAddressData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle confirmation button press
  const handleConfirm = () => {
    // Validate required fields
    if (!addressData.addressLine1.trim()) {
      // You could add actual validation alerts here
      console.warn('Address line is required');
      return;
    }

    dispatch(setLiveOrderDeliveryAddress(addressData));
    navigation.goBack();
  };

  const handleCardPress = (id) => {
    setSelectedId(id);
  };

  const renderItem = ({ item }) => {
    const id = item;
    const w = sW / 2 - SPACING;
    const isSelected = selectedId === id;
    return (
      <TouchableOpacity onPress={() => handleCardPress(id)}>
        <View
          className={`mb-[23.33px] rounded-[11.33px] border-4 ${
            isSelected ? 'border-[#30C04F]' : 'border-gray-300'
          }`}
          style={{
            width: w,
            height: w + SPACING * 3,
            backgroundColor: '#f8f8f8',
          }}
        >
          <View
            className={`h-[22.39px] w-[22.39px] rounded-full border-2 border-white ${
              isSelected ? 'transparent' : 'bg-white'
            }`}
            style={{
              position: 'absolute',
              zIndex: 10,
              right: 10,
              top: 10,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {isSelected && (
              <View className="h-[12px] w-[12px] rounded-full bg-white" />
            )}
          </View>
          <Image
            source={{ uri: 'https://picsum.photos/200' }}
            className="rounded-tl-[8px] rounded-tr-[8px] items-center"
            style={{
              height: w,
            }}
          />
          <View className="pt-[7.55px] flex-row items-center justify-between px-2">
            <View className="gap-[3.78px]">
              <Text className="font-Regular text-[9.44px] text-[#A3A3A3]">{'Seller Location'}</Text>
              <Text className="font-medium text-[15.1px] text-[#000]">{'Location details here'}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className='bg-white py-5 w-full rounded-t-3xl h-full'>
      <View className='flex-row justify-between items-center mx-4 mb-2'>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View className='flex-row items-center content-center'>
            <AntDesign name="left" size={20} color="black" />
            <Text className='text-black'>Back</Text>
          </View>
        </TouchableOpacity>
        <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
          Delivery to
        </Text>
        <View className='px-3'/>
      </View>
      <View className="border-b-2 border-gray-200"></View>
      <ScrollView>
        <Text className="text-[#aeaeae] ml-4 mt-4 font-Thin">{'1). Input address'}</Text>
        <PaymentInput 
          heading="Address line 1" 
          placeholder="2 abc street" 
          value={addressData.addressLine1}
          onChangeText={(text) => handleAddressChange('addressLine1', text)}
        />
        <PaymentInput 
          heading="Postal code" 
          placeholder="input" 
          value={addressData.postalCode}
          onChangeText={(text) => handleAddressChange('postalCode', text)}
        />
        <PaymentInput 
          heading="Town/City" 
          placeholder="input" 
          value={addressData.townCity}
          onChangeText={(text) => handleAddressChange('townCity', text)}
        />
        <PaymentInput 
          heading="Confirm phone number" 
          placeholder="+44 767497998" 
          value={addressData.phoneNumber}
          onChangeText={(text) => handleAddressChange('phoneNumber', text)}
        />
        {/* <Text className="text-[#595959] ml-4 mt-4 font-bold self-center">Or</Text>
        <Text className="text-[#aeaeae] ml-4 mt-4 font-Thin">
          {'2). Select a Pickup location '}
        </Text>
        <FlatList
          data={[1, 2, 3, 4]}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderItem}
          onEndReachedThreshold={0.7}
          contentContainerStyle={{
            paddingBottom: 130,
            gap: SPACING / 2,
            alignContent: 'center',
            alignItems: 'center',
          }}
          columnWrapperStyle={{ gap: SPACING / 2 }}
        /> */}
      </ScrollView>
      <PillBtn
        lbl={'Confirm'}
        bg={'#5f5f5f'}
        tClr={'#fff'}
        onPress={handleConfirm}
        style={{
          width: sW - SPACING * 2,
          paddingHorizontal: SPACING,
          paddingVertical: SPACING / 1.5,
          alignSelf: 'center',
          marginTop: SPACING / 2,
        }}
      />
    </View>
  );
};

export default DeliveryAddress;

const PaymentInput = ({ heading, placeholder, value, onChangeText }) => {
  return (
    <View>
      <Text className="text-black ml-4 mt-4">{heading}</Text>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        className="text-base text-black m-4 px-4 h-10 rounded-lg"
        style={{ borderWidth: 1, borderColor: '#aeaeae' }}
        placeholderTextColor="#aeaeae"
      />
    </View>
  );
};
