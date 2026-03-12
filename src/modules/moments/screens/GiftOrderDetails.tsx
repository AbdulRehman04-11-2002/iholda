import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { toast } from 'sonner-native';
import Box from '../../../../assets/svg/box.svg';
import CustomHeader from '../../../components/Header/CustomHeader';
import Screen from '../../../components/Screen';
import { useRespondToGiftOrderMutation } from '../../../services/cart/cart.mutation';
import { cartKeys } from '../../../services/cart/cart.keys';
import { useOrderDetailsQuery } from '../../../services/orders/orders.query';
import { ordersKeys } from '../../../services/orders/orders.keys';
import { userSelector } from '../../../store/auth/userSelectors';
import { isWishOrder, usesGiftOrderDetailsScreen } from '../../../utils/order';

const GIFT_BACKGROUND = '#EFE7C5';
const GIFT_BORDER = '#8D8A7A';
const GIFT_TEXT = '#171717';
const GIFT_MUTED = '#3F3A2D';

const resolveDisplayName = (value?: string | null) => {
  if (!value) return 'receiver';
  return value.startsWith('@') ? value.slice(1) : value;
};

const getMerchantLabel = (merchant: any) => {
  if (!merchant) return 'Someone';

  if (typeof merchant === 'string') {
    return /^[a-f0-9]{24}$/i.test(merchant) ? 'Someone' : merchant;
  }

  return merchant.businessName || merchant.userName || merchant.name || 'Someone';
};

const getInitialDeliverySelection = (deliveryAddress?: string | null) => {
  if (!deliveryAddress) return null;
  return deliveryAddress.startsWith('Pickup:') ? 'pickup' : 'home';
};

const DeliveryOption = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    className="flex-row items-center justify-between rounded-[10px] border px-4 py-4"
    style={{ borderColor: GIFT_BORDER }}
  >
    <Text className="text-[15px] font-normal" style={{ color: GIFT_TEXT }}>
      {label}
    </Text>
    <View
      className="h-7 w-7 items-center justify-center rounded-full border"
      style={{ borderColor: GIFT_TEXT }}
    >
      {selected ? <View className="h-[18px] w-[18px] rounded-full bg-[#171717]" /> : null}
    </View>
  </TouchableOpacity>
);

const GiftOrderDetails = ({ navigation, route }: any) => {
  const orderId = route.params?.orderId;
  const { data: orderData, isLoading, error } = useOrderDetailsQuery(orderId, !!orderId);
  const respondToGiftOrderMutation = useRespondToGiftOrderMutation();
  const queryClient = useQueryClient();
  const { user }: any = useSelector(userSelector);

  const receiverName = resolveDisplayName(user?.userName || user?.user?.userName);
  const routeSelectedDelivery = route.params?.selectedDelivery as 'home' | 'pickup' | undefined;
  const routeDeliveryAddress = route.params?.deliveryAddress as string | undefined;

  React.useEffect(() => {
    if (orderData && !usesGiftOrderDetailsScreen(orderData)) {
      navigation.replace('OrderDetails', { orderId });
    }
  }, [navigation, orderData, orderId]);

  if (isLoading) {
    return (
      <Screen background={GIFT_BACKGROUND} statusBarStyle="dark-content">
        <View
          className="flex-1 items-center justify-center px-6"
          style={{ backgroundColor: GIFT_BACKGROUND }}
        >
          <Text className="text-[15px]" style={{ color: GIFT_MUTED }}>
            Loading gift order...
          </Text>
        </View>
      </Screen>
    );
  }

  if (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch gift order';

    return (
      <Screen background={GIFT_BACKGROUND} statusBarStyle="dark-content">
        <View
          className="flex-1 items-center justify-center px-6"
          style={{ backgroundColor: GIFT_BACKGROUND }}
        >
          <Text className="text-center text-[15px] text-[#B00020]">{errorMessage}</Text>
        </View>
      </Screen>
    );
  }

  if (!orderData || !usesGiftOrderDetailsScreen(orderData)) {
    return null;
  }

  const isWishFlow = isWishOrder(orderData);
  const senderLabel = getMerchantLabel(orderData.user);
  const senderHandle = `@${resolveDisplayName(senderLabel)}`;
  const selectedDelivery =
    routeSelectedDelivery ?? getInitialDeliverySelection(orderData.deliveryAddress);
  const selectedAddress = routeDeliveryAddress ?? orderData.deliveryAddress ?? '';
  const isAcceptDisabled =
    respondToGiftOrderMutation.isPending || !selectedDelivery || !selectedAddress.trim();

  const handleOpenHomeDelivery = () => {
    navigation.navigate('GiftOrderDeliveryAddress', {
      orderId,
      initialForm: route.params?.deliveryForm,
    });
  };

  const handleOpenPickupLocation = () => {
    navigation.navigate('GiftOrderPickupLocation', {
      orderId,
      initialForm: route.params?.pickupForm,
    });
  };

  const handleAcceptOrder = async () => {
    if (!selectedAddress.trim()) {
      toast.error('Choose a delivery option first');
      return;
    }

    try {
      console.log('Accepting gift order with address:', selectedAddress);
      console.log('orderId:', orderId);
      await respondToGiftOrderMutation.mutateAsync({
        orderId,
        status: 'accept',
        deliveryAddress: selectedAddress.trim(),
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: cartKeys.userOrders() }),
        queryClient.invalidateQueries({ queryKey: ordersKeys.detail(orderId) }),
      ]);

      toast.success(isWishFlow ? 'Wish order accepted' : 'Gift order accepted');
    } catch (mutationError: any) {
      const errorMessage =
        mutationError?.response?.data?.message ||
        mutationError?.message ||
        (isWishFlow ? 'Failed to accept wish order' : 'Failed to accept gift order');
      toast.error(errorMessage);
    }
  };

  return (
    <Screen background={GIFT_BACKGROUND} statusBarStyle="dark-content">
      <View className="flex-1" style={{ backgroundColor: GIFT_BACKGROUND }}>
        <View className="border-b px-4 pb-3 pt-3" style={{ borderBottomColor: '#D6CFAD' }}>
          <CustomHeader
            showBackIcon
            showBackText="Back"
            centerComponent={
              <Text className="text-[16px] font-semibold text-black">
                {isWishFlow ? 'Wish Granted' : 'Gift Order'}
              </Text>
            }
          />
        </View>

        <View className="flex-1 justify-between px-7 pb-8 pt-7">
          <View className="items-center">
            <View className="mt-2">
              <Box width={250} height={230} />
            </View>

            <Text className="mt-3 text-center text-[20px] font-bold text-[#A50000]">
              Hi @{receiverName}!
            </Text>

            <Text
              className="mt-2 px-4 text-center text-[14px] leading-5"
              style={{ color: GIFT_MUTED }}
            >
              {isWishFlow
                ? `${senderHandle} granted your wish.`
                : `${senderHandle} has ordered an item for you.`}
            </Text>

            <View className="mt-16 w-full">
              <Text
                className="mb-4 text-center text-[16px] font-semibold"
                style={{ color: GIFT_TEXT }}
              >
                Choose how you would like to receive it
              </Text>

              <View>
                <DeliveryOption
                  label="Home Delivery"
                  selected={selectedDelivery === 'home'}
                  onPress={handleOpenHomeDelivery}
                />

                <View className="h-8" />

                <DeliveryOption
                  label="Pickup from drop location"
                  selected={selectedDelivery === 'pickup'}
                  onPress={handleOpenPickupLocation}
                />
              </View>

              {selectedAddress ? (
                <View
                  className="mt-5 rounded-[12px] border px-4 py-3"
                  style={{ borderColor: '#D6CFAD', backgroundColor: '#F5EFD4' }}
                >
                  <Text
                    className="text-[12px] font-semibold uppercase text-[#6B624A]"
                    style={{ letterSpacing: 0.8 }}
                  >
                    {selectedDelivery === 'pickup' ? 'Pickup location' : 'Delivery address'}
                  </Text>
                  <Text className="mt-2 text-[14px] leading-5" style={{ color: GIFT_TEXT }}>
                    {selectedAddress}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleAcceptOrder}
            disabled={isAcceptDisabled}
            className={`rounded-full px-4 py-4 ${isAcceptDisabled ? 'bg-[#7E7E7E]' : 'bg-black'}`}
          >
            <Text className="text-center text-[15px] font-semibold text-white">
              {respondToGiftOrderMutation.isPending ? 'Accepting...' : 'Accept order'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
};

export default GiftOrderDetails;
