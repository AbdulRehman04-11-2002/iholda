import { View, Text, TouchableOpacity } from 'react-native';
import React, { useCallback, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import CustomHeader from '../../../components/Header/CustomHeader';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useOrderDetailsQuery } from '../../../services/orders/orders.query';
import { useCancelOrderMutation } from '../../../services/orders/orders.mutation';
import { ordersKeys } from '../../../services/orders/orders.keys';
import { cartKeys } from '../../../services/cart/cart.keys';
import Screen from '../../../components/Screen';
import MoneyText from '../../../components/price/MoneyText';
import { isGiftOrder } from '../../../utils/order';

const OrderDetails = ({ navigation, route }: any) => {
  const { orderId } = route.params;
  const { data: orderData, isLoading, error } = useOrderDetailsQuery(orderId, !!orderId);
  const cancelOrderMutation = useCancelOrderMutation();
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (orderData && isGiftOrder(orderData)) {
      navigation.replace('GiftOrderDetails', { orderId });
    }
  }, [navigation, orderData, orderId]);

  const isCancelable = orderData?.orderStatus === 'New Order';

  const handleCancelOrder = async () => {
    if (!orderId || !isCancelable || cancelOrderMutation.isPending) {
      return;
    }

    try {
      const response = await cancelOrderMutation.mutateAsync(orderId);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ordersKeys.detail(orderId) }),
        queryClient.invalidateQueries({ queryKey: cartKeys.userOrders() }),
      ]);

      toast.success(response.message || 'Order cancelled successfully');
    } catch (cancelError: any) {
      const errorMessage =
        cancelError?.response?.data?.message ||
        cancelError?.message ||
        'Failed to cancel order';
      toast.error(errorMessage);
    }
  };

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

  if (isLoading) {
    return (
      <Screen statusBarStyle="dark-content"><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading order details...</Text>
      </View></Screen>
    );
  }

  if (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch order details';
    return (
      <Screen statusBarStyle="dark-content"><View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>{errorMessage}</Text>
      </View></Screen>
    );
  }

  if (orderData && isGiftOrder(orderData)) {
    return null;
  }

  return (
    <Screen statusBarStyle="dark-content"><View style={{ flex: 1, backgroundColor: '#e1e1e1' }}>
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
        <Text className="text-black font-bold" numberOfLines={1} ellipsizeMode="tail">
          {orderData?.merchant?._id ? `Seller ID: ${orderData.merchant._id}` : 'Seller ID: —'}
        </Text>
        <Text className="text-[#6B6E82] underline" numberOfLines={1} ellipsizeMode="tail">
          {orderData?.orderNumber != null
            ? `Order No #${String(orderData.orderNumber).padStart(4, '0')}`
            : `Order No #${orderData?._id?.slice(-6) ?? '—'}`}
        </Text>
        <Text className="text-black mt-3">
          Delivery Address :{' '}
          <Text className="text-[#001AFF] underline">{orderData?.deliveryAddress}</Text>
        </Text>
        <Text className="text-black mt-3">Order date : {formatDate(orderData?.createdAt)}</Text>
        <View className="flex-row items-center content-center justify-start mt-3">
          <Text className="text-[#6B6E82] text-16">{orderData?.items?.length || 0} Items</Text>
          <View className="border-l h-[100%] border-[#CACCDA] mx-3" />
          <MoneyText
            amount={orderData?.amount}
            sourceCurrency={orderData?.currencyUnit || 'USD'}
            className="text-black font-bold"
          />
        </View>

        {orderData?.items?.map((item, idx) => (
          <Text className="text-black mt-3" key={idx}>{`${
            item.quantity
          }x Item ID: ${item.itemId.slice(0, 8)}...`}</Text>
        ))}
        <Stepper orderStatus={orderData?.orderStatus} />
      </View>

      {isCancelable ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleCancelOrder}
          disabled={cancelOrderMutation.isPending}
          className="self-center absolute bottom-8 rounded-3xl border border-black px-10 py-2"
        >
          <Text className="text-black font-bold">
            {cancelOrderMutation.isPending ? 'Cancelling...' : 'Cancel'}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View></Screen>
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
      case 'pending':
        return { orderPlaced: true, processing: true, orderReady: false };
      case 'Ready':
      case 'completed':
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
