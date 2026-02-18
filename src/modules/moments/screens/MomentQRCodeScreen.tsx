import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Image, LayoutChangeEvent, ScrollView, Text, View } from 'react-native';
import { NavigationProp, useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import QRCode from 'react-native-qrcode-svg';
import { MomentsStackParamList } from '../MomentsStackNavigator';
import { getImageLink } from '../helpers/imageHelpers';
import { useCurrentUserProfileQuery } from '../../../services/auth/auth.query';
import { useCalculateDiscountQuery } from '../../../services/discount/discount.query';
import Screen from '../../../components/Screen';

const MomentsQRCodeScreen = () => {
  const [viewHeight, setViewHeight] = useState(0);
  const { navigate } = useNavigation<NavigationProp<MomentsStackParamList>>();
  const route = useRoute();

  const { data: profileData, isLoading: isLoadingProfile } = useCurrentUserProfileQuery();
  const profilePhoto = profileData?.data.user?.photo?.mediaId;
  console.log(profileData, 'profileData');
  const qrCode = profileData?.data.user.userQrCode;
  const username = profileData?.data.user.userName;
  const userId = profileData?.data.user?._id;

  const { merchantId, metId } = route.params || {};

  const { data: discountData, isLoading: isLoadingDiscount } = useCalculateDiscountQuery({
    merchantId,
    userId,
    metId,
    enabled: !!merchantId && !!userId,
  });

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setViewHeight(width);
  };

  let qrPayload = qrCode;
  if (merchantId && discountData) {
    qrPayload = JSON.stringify({
      merchantId,
      userId,
      discountAmount: discountData?.data?.discount,
    });
    console.log(qrPayload, 'merchant');
  }

  return (
    <Screen statusBarStyle="dark-content"><ScrollView className="bg-black px-7 pb-6 flex-1">
      <Header
        showBackIcon
        backIconColor="white"
        onPressRight={() => navigate('MomentsStackNav', { screen: 'MomentsQrScan' })}
        rightComponent={<Icons.ScanQrCodeIcon />}
      />
      <View className="bg-white rounded-2xl px-7 py-6 mt-16">
        <View className="flex-row items-center">
          {profilePhoto ? (
            <Image
              className="h-14 w-14 rounded-full mr-2"
              source={{ uri: getImageLink(profilePhoto) }}
            />
          ) : null}
          <Text className={text({ type: 'b16' })}>{username}</Text>
        </View>
        <View onLayout={handleLayout} className="w rounded-xl mt-4 w-full">
          {isLoadingProfile || (merchantId && isLoadingDiscount) ? (
            <ActivityIndicator size={'small'} />
          ) : (
            <QRCode size={viewHeight} value={qrPayload} />
          )}
        </View>
        <View className="mt-3">
          <Text
            className={text({
              type: 'r15',
              class: 'text-center text-black-o-50',
            })}
          >
            {merchantId
              ? 'Scan the QR code to get your discount'
              : 'Scan the QR code to meet me on iHolda'}
          </Text>
          <Text
            className={text({
              type: 'b18',
              class: 'text-center text-black-o-50 mt-4',
            })}
          >
            iHolda
          </Text>
        </View>
      </View>
      <View style={{ height: 20 }} />
    </ScrollView></Screen>
  );
};

export default MomentsQRCodeScreen;
