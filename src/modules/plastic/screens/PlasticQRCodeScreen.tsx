import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import {
  NavigationProp,
  RouteProp,
  StackActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';
import { width } from '../../../utils/helpers';

import DropOffLocationItem from '../components/DropOffLocationItem';
import { PlasticStackParamList } from '../PlasticStackNavigator';
import QRCode from 'react-native-qrcode-svg';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectQrCodeData } from '../../../store/plastic/userPlasticSlice';
import socketService from '../../../services/Socket';

const PlasticQRCodeScreen = () => {
  const { params } = useRoute<RouteProp<PlasticStackParamList, 'PlasticQRCode'>>();
  const userQrCode = useSelector(selectQrCodeData);
  const { dispatch, navigate } = useNavigation<NavigationProp<PlasticStackParamList>>();
  const [id, setId] = useState(userQrCode);

  const onCompletePlastic = (data: any) => {
    console.log(data, 'data');
    navigate('PlasticDeliveredDetails', { data });
  };

  useEffect(() => {
    const socketEvent = `completePlasticSupply/${params.plasticInformation._id}`;
    socketService?.on(socketEvent, onCompletePlastic);

    return () => {
      socketService?.removeListener(socketEvent, onCompletePlastic);
    };
  }, [params.plasticInformation._id]);

  return (
    <ScrollView className="bg-milkWhite" showsVerticalScrollIndicator={false}>
      <View className="px-7 flex-1">
        <Header title="Go to drop off location" />
        <Text className={text({ type: 'l13', class: 'mb-2 mt-12' })}>
          Your drop off location is
        </Text>
        <DropOffLocationItem
          onPressLocation={() => console.log('Something')}
          location={params.location}
        />
        <Pressable
          onPress={() => {
            dispatch(StackActions.pop(2));
          }}>
          <Text className={text({ type: 'r12', class: 'text-right' })}>Change</Text>
        </Pressable>
        <Text className={text({ type: 'l13', class: 'mt-12 mb-7 text-center' })}>
          Present your QR code at drop off location{' '}
        </Text>
        <View className="self-center pb-8">
          <QRCode value={id} size={300} />
        </View>
      </View>
    </ScrollView>
  );
};

export default PlasticQRCodeScreen;
