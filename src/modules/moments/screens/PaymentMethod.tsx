import {
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Modal,
  Image,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { sW } from '../../../utils/helpers';
import { SPACING } from '../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import PillBtn from '../components/PillBtn';
import EligibleCOD from '../components/EligibleCOD';

const PaymentMethod = ({route}) => {
  const {productId} = route?.params
  const navigation: any = useNavigation();
  const PAYMENT_METHODS = [
    'Visa/Mastercard (Stripe)',
    'Bank Cards (Paystack)',
    'Mobile money',
    'Cash on Delivery',
  ];
  const [selectedMethod, setSelectedMethod] = useState('');
  const [communityPoints, setCommunityPoints] = useState(50);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (route?.params?.selectedMethod) {
      setSelectedMethod(route.params.selectedMethod);
    }
  }, [route?.params?.selectedMethod]);

  const handleSelection = (method: string) => {
    if(method === 'Cash on Delivery'){
      setSelectedMethod(method);
    }
      else{
        setModalVisible(true)
      }
    
  };

  const Btn = ({ lbl }: any) => {
    const isSelected = selectedMethod === lbl;
    return (
      <TouchableOpacity
        className="flex-row items-center justify-between border-2 border-gray-300 rounded-lg py-4 px-2 mb-2 "
        onPress={() => handleSelection(lbl)}
      >
        <Text>{lbl}</Text>
        <View
          className={`w-5 h-5 rounded-full border-[1px] ${
            isSelected ? 'bg-black border-black' : 'transparent'
          }`}
        />
      </TouchableOpacity>
    );
  };

  return (
    <>
      <View className="flex-1 bg-gray-100">
        <View className="flex-row justify-between items-center mx-4 mb-2 mt-4">
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <View className="flex-row items-center">
              <AntDesign name="left" size={20} color="black" />
              <Text className="text-black">Back</Text>
            </View>
          </TouchableOpacity>
          <Text className="flex-1 text-center text-black text-lg font-bold">
            Payment method
          </Text>
          <View className="w-10" />
        </View>
        <View className="border-b-2 border-gray-200" />
        <ScrollView>
          <View className="bg-white p-4 rounded-lg mx-4 mt-4">
            <Text className="text-black mb-3">Select payment method</Text>
            {PAYMENT_METHODS.map((el, index) => (
              <Btn key={index} lbl={el} />
            ))}
          </View>
        </ScrollView>
        <PillBtn
        onPress={() =>
          navigation.navigate({
            name: 'ProductDetailsModal',
            params: { selectedMethod },
            merge: true,
          })
        }
          lbl={'Add payment method'}
          bg={'#03A9F4'}
          tClr={'#fff'}
          style={{
            width: sW - SPACING * 2,
            paddingHorizontal: SPACING,
            paddingVertical: SPACING / 1.5,
            alignSelf: 'center',
            marginVertical: SPACING,
            borderColor: 'transparent',
          }}
        />
        <Text></Text>
      </View>
      <EligibleCOD modalVisible={modalVisible} setModalVisible={setModalVisible} />
    </>
  );
};

export default PaymentMethod;
