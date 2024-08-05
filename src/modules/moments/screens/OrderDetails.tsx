import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useMemo, useRef, useCallback, useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const OrderDetails = ({ navigation }: any) => {
  return (
    <View style={{ flex: 1, backgroundColor: '#e1e1e1' }}>
      <View style={{ paddingHorizontal: 20, paddingVertical: 15.5 }}>
        <CustomHeader
          ShowBackText="Back"
          customIcon={
            <MaterialIcons
              name="arrow-back-ios"
              color="#000"
              size={24}
              onPress={() => navigation.goBack()}
            />
          }
          showBackIcon
          centerComponent={
            <Text style={{ fontWeight: '600', fontSize: 16, color: 'black' }}>Order Details</Text>
          }
        />
      </View>

      <View className="bg-white p-3 w-[90%] self-center rounded-lg">
        <View className="flex-row items-center content-center justify-between">
          <Text className='text-black font-bold'>Seller name</Text>
          <Text className='text-[#6B6E82] underline'>order No #162</Text>
        </View>
        <Text className='text-black mt-3'>
          Delivery Address : <Text className='text-[#001AFF] underline'>ABC restaurant name, Location</Text>
        </Text>
        <Text className='text-black mt-3'>Order date : 12:30pm , 28/05/24</Text>
        <View className="flex-row items-center content-center justify-start mt-3">
          <Text className='text-[#6B6E82] text-16'>04 Items</Text>
          <View className="border-l h-[100%] border-[#CACCDA] mx-3" />
          <Text className='text-black font-bold'>3500NGN</Text>
        </View>

        {[1, 2, 3, 4].map((el, idx) => (
          <Text className='text-black mt-3' key={idx}>{`3x Item${el}`}</Text>
        ))}
        <Stepper />
      </View>

      <View className='border border-black-o-40 self-center rounded-3xl absolute bottom-8'>
            <Text className='text-black font-bold py-2 px-10'>
                Cancel
            </Text>
        </View>
    </View>
  );
};

export default OrderDetails;

const Stepper = () => {
  const [dashedLineWidth, setDashedLineWidth] = useState(0);

  const ProgressDot = ({ text, active, showDashed = true }: any) => {
    return (
      <View>
        <View className={`rounded-3xl ${active ? 'bg-[#3CC13B]' : 'bg-[#909090]'} self-center`}>
          <View
            style={{ borderWidth: 2, margin: 1, width: 10 }}
            className={`rounded-3xl border-spacing-3 border-[#f5f5f5] ${
              active ? 'bg-[#3CC13B]' : 'bg-[#909090]'
            }] p-2`}
          />
          {showDashed && <DashedLine />}
        </View>
        <Text className={`mt-3 text-[${active ? '#3CC13B' : '#909090'}]`}>{text}</Text>
      </View>
    );
  };

  const DashedLine = () => {
    return (
      <View
        style={{
          height: 1,
          width: dashedLineWidth,
          position: 'absolute',
          borderTopWidth: 1,
          borderColor: '#3CC13B',
          borderStyle: 'dashed',
          left: 16,
          top: 10,
        }}
      />
    );
  };
  return (
    <View className="bg-[#f5f5f5] rounded py-8 mt-3">
      <View
        className="flex-row justify-evenly"
        onLayout={useCallback((event: any) => {
          const { width } = event.nativeEvent.layout;
          // console.log('height of view', height)
          setDashedLineWidth(width / 4); //justify-evenly 3 dots means 4 sections
        }, [])}>
        <ProgressDot text={'Order Placed'} active />
        <ProgressDot text={'Processing'} active />
        <ProgressDot text={'Order Ready'} showDashed={false} />
      </View>
    </View>
  );
};
