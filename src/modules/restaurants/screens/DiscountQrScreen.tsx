import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, StackActions, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { text } from '../../../theme/text';
import { formatDateDifference, units, width } from '../../../utils/helpers';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import QRCode from 'react-native-qrcode-svg';
import { userSelector } from '../../../store/auth/userSelectors';
import { discountApi } from '../../../api/discount/discount.api';

const DiscountQrScreen = ({ route }: any) => {
  const { top, bottom } = useSafeAreaInsets();
  const matchedUser = route?.params.user;
  const { user } = useSelector(userSelector);
  const [viewHeight, setViewHeight] = useState(0);
  const restaurantData = route.params?.restaurantData;
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewHeight(width);
  };

  const { dispatch, reset } = useNavigation<NavigationProp<any>>();

  const navigateToRoot = () => {
    dispatch(StackActions.popToTop());
  };

  const onPressRestaurant = () => {
    reset({
      index: 1,
      routes: [
        { name: 'BottomTabs' },
        {
          name: 'RestaurentDetail',
          params: { item: restaurantData },
        },
      ],
    });
  };
  console.log(route.params.merchantId, 'route.params.merchantId');
  console.log(route.params.metId, 'route.params.metId');
  const {
    isLoading,
    error,
    data: discountData,
  } = useQuery(['calculateDiscount', route.params.merchantId, route.params.metId], async () => {
    return discountApi.calculateDiscount({
      merchantId: route.params.merchantId,
      userId: user?._id,
      metId: route.params.metId,
    });
  });
  console.log(discountData, 'discountData');
  if (isLoading) {
    return <ActivityIndicator size="large" color="#00ff00" />;
  }

  if (error) {
    return <Text>Error loading discount data</Text>;
  }

  const qrPayload = {
    merchantId: route.params?.merchantId,
    discountAmount: discountData?.data?.discount,
    metId: route.params?.metId,
    userId: user?._id,
  };

  return (
    <ScrollView
      className="bg-black px-7 pb-6 flex-1"
      contentContainerStyle={{
        paddingTop: top + 16,
        paddingBottom: bottom === 0 ? 16 : bottom,
      }}>
      <Text
        className={text({
          type: 'b44',
          class: 'text-white mt-10 text-center px-10 mb-3',
        })}>
        {discountData ? `${discountData.data.discount}% OFF` : 'Loading Discount...'}
      </Text>
      <Text
        className={text({
          type: 'r14',
          class: 'text-white text-center px-10 mb-3',
        })}>
        Scan this code at the restaurant to get{' '}
        {discountData ? `${discountData.data.discount}%` : ''} OFF with @{matchedUser.userName}
      </Text>
      <View className="flex-row self-center mb-2 mt-4">
        <View className="overflow-hidden border-white rounded-2xl border-4  -rotate-30 ">
          <Image source={{ uri: getImageLink(user?.photo.mediaId) }} className="w-16 h-16" />
        </View>
        <View className="overflow-hidden border-white  rounded-2xl border-4 -left-8 top-2 rotate-30">
          <Image
            source={{ uri: getImageLink(matchedUser?.photo?.mediaId) }}
            className="w-16 h-16"
          />
        </View>
      </View>

      <View className="bg-white  rounded-2xl px-3 py-6 mt-16 h-[350] mx-5">
        <View onLayout={handleLayout} className="w rounded-xl mt-4 w-full items-center">
          <QRCode size={viewHeight - 50} value={JSON.stringify(qrPayload)} />
        </View>

        <View className="mt-3">
          <Text
            className={text({
              type: 'r15',
              class: 'text-center text-black-o-50',
            })}>
            Scan the QR code to meet me on iHolda
          </Text>
        </View>
      </View>

      <Text
        className={text({
          type: 'r13',
          class: 'text-center text-white-o-60 mt-5',
        })}>
        This code is valid for 24 hours and can be used only in the restaurant that you have
        selected.
      </Text>

      <Button
        title="Done"
        type="borderedSolid"
        onPress={onPressRestaurant}
        customContainer="self-center px-10 mt-16"
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  contentContainer: { paddingLeft: units.vw * 12 },
  image: { height: units.vh * 30, width: '100%' },
});

export default DiscountQrScreen;
