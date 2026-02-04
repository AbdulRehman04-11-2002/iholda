import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useMemo, useRef, useCallback, useState, useEffect } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import Icons from '../../../components/Icons';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ordersApi } from '../../../services/orders/orders.api';

const OrderDetails = ({ navigation, route }: any) => {
  const { orderId } = route.params;
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await ordersApi.getOrderDetails(orderId);

        if (response.status === 200) {
          setOrderData(response.orderData);
        } else {
          setError(response.message || 'Failed to fetch order details');
        }
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError('Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  // Format date for display
  const formatDate = dateString => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear().toString().slice(-2);

    return `${formattedHours}:${formattedMinutes}${ampm}, ${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading order details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#e1e1e1' }}>
      <View style={{ paddingHorizontal: 20, paddingVertical: 15.5 }}>
        <CustomHeader
          showBackText="Back"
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
          <Text className="text-black font-bold">
            {orderData?.merchant?._id
              ? `Seller ID: ${orderData.merchant._id.slice(0, 8)}...`
              : 'Seller name'}
          </Text>
          <Text className="text-[#6B6E82] underline">order No #{orderData?.orderNumber}</Text>
        </View>
        <Text className="text-black mt-3">
          Delivery Address :{' '}
          <Text className="text-[#001AFF] underline">{orderData?.deliveryAddress}</Text>
        </Text>
        <Text className="text-black mt-3">Order date : {formatDate(orderData?.createdAt)}</Text>
        <View className="flex-row items-center content-center justify-start mt-3">
          <Text className="text-[#6B6E82] text-16">{orderData?.items?.length || 0} Items</Text>
          <View className="border-l h-[100%] border-[#CACCDA] mx-3" />
          <Text className="text-black font-bold">
            {orderData?.amount?.toFixed(2)} {orderData?.currencyUnit}
          </Text>
        </View>

        {orderData?.items?.map((item, idx) => (
          <Text className="text-black mt-3" key={idx}>{`${
            item.quantity
          }x Item ID: ${item.itemId.slice(0, 8)}...`}</Text>
        ))}
        <Stepper orderStatus={orderData?.orderStatus} />
      </View>

      <View className="border border-black-o-40 self-center rounded-3xl absolute bottom-8">
        <Text className="text-black font-bold py-2 px-10">Cancel</Text>
      </View>
    </View>
  );
};

export default OrderDetails;

const Stepper = ({ orderStatus }) => {
  const [dashedLineWidth, setDashedLineWidth] = useState(0);

  // Determine which steps are active based on order status
  const determineActiveSteps = status => {
    switch (status) {
      case 'New Order':
        return { orderPlaced: true, processing: false, orderReady: false };
      case 'Processing':
        return { orderPlaced: true, processing: true, orderReady: false };
      case 'Ready':
      case 'Completed':
        return { orderPlaced: true, processing: true, orderReady: true };
      default:
        return { orderPlaced: true, processing: false, orderReady: false };
    }
  };

  const activeSteps = determineActiveSteps(orderStatus);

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
          setDashedLineWidth(width / 4); //justify-evenly 3 dots means 4 sections
        }, [])}
      >
        <ProgressDot text={'Order Placed'} active={activeSteps.orderPlaced} />
        <ProgressDot text={'Processing'} active={activeSteps.processing} />
        <ProgressDot text={'Order Ready'} active={activeSteps.orderReady} showDashed={false} />
      </View>
    </View>
  );
};
