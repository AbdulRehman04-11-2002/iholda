import {
  ScrollView,
  Text,
  View,
  Image,
  FlatList,
  TouchableOpacity,
  BackHandler,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Header from '../../../components/Header/Header';
import { text } from '../../../theme/text';

import Icons from '../../../components/Icons';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { PROFILE_PLACEHOLDER_IMG } from '../../../utils/constants';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import { useEffect, useState } from 'react';

const PlasticRescue = () => {
  const navigation: any = useNavigation();
  const { user } = useSelector(userSelector);
  const [data, setData] = useState<any>();
  const { user2 }: any = useRoute()?.params || {};
  console.log('🚀 ~ PlasticRescue ~ user2:', user2);
  const [buttonDisabled, setButtonDisabled] = useState(false);

  const DATA = data?.plastics || [];
  const allTimeRescued = data?.allTimeRescued;
  const thisWeekRescued = data?.thisWeekRescued;

  useEffect(() => {
    getData();
    if (user2?._id) {
      setButtonDisabled(true);
    } else {
      setButtonDisabled(false);
    }
  }, [user2, user]);

  const getData = async () => {
    if (user2) {
      const response: any = await Api.getPlasticRescued(user2?._id,1, 10);
      console.log('🚀 ~ getData ~ response:', response);
      setData(response?.data);
      return;
    }
    const response: any = await Api.getPlasticRescued(user?._id,1, 10);
    setData(response?.data);
  };

  const getPlasticCounts = (plastics: any) => {
    let count = 0;

    for (let i = 0; i < plastics.length; i++) {
      count += plastics[i].quantity;
    }

    return count;
  };

  const handleBottlePress = (data: any) => {
    navigation.navigate('PlasticConfirmation', {
      plasticId: data?._id,
      plastics: data?.plastics,
      data:data
    });
  };

  const getDate = (date: string) => {
    const originalDate = new Date(date);

    // Extract day, month, and year from the original date
    const day = originalDate.getUTCDate();
    const month = originalDate.getUTCMonth() + 1; // Months are zero-based, so add 1
    const year = originalDate.getUTCFullYear();

    // Format the date as "DD/MM/YYYY"
    return `${day}/${month}/${year}`;
  };

  // useEffect(() => {
  //   const backAction = () => {
  //       navigation.goBack();
  //       return true;
  //   };

  //   const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

  //   return () => backHandler.remove();
  // }, []);

  // useEffect(() => {
  //   socketService.emit('getUpcomingPlastics', {
  //     userId: user?._id,
  //   });

  //   socketService.on(`getUpcomingPlastics/${user?._id}`, onUpcomingPlastics);
  //   socketService.on(`newPlastic/${user?._id}`, onNewPlastic);

  //   return () => {
  //     socketService.removeListener(
  //       `getUpcomingPlastics/${user?._id}`,
  //       onUpcomingPlastics,
  //     );
  //     socketService.removeListener(`newPlastic/${user?._id}`, onNewPlastic);
  //   };
  // }, []);

  return (
    <View className="flex-1 bg-white px-6">
      <Header
        onPressLeft={navigation.goBack}
        leftComponent={<Icons.CrossIcon />}
        title="Plastic Rescue"
        onPressBackIcon={() => navigation.goBack()}
      />

      <View style={{ height: 70 }} />

      <View
        style={{
          flexDirection: 'row',
          gap: 10,
          marginBottom: 50,
          paddingHorizontal: 10,
        }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: 'black',
            borderRadius: 10,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 10,
            paddingHorizontal: 5,
          }}>
          <Text style={{ fontSize: 18, color: 'black' }}>This Week</Text>
          <Text style={{ fontSize: 21, color: '#595959', fontWeight: '800' }}>
            {thisWeekRescued}
          </Text>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: 'black',
            borderRadius: 10,
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 10,
            paddingHorizontal: 5,
          }}>
          <Text style={{ fontSize: 18, color: 'black' }}>All time</Text>
          <Text style={{ fontSize: 21, color: '#595959', fontWeight: '800' }}>
            {allTimeRescued}
          </Text>
        </View>
      </View>

      <Text className={text({ type: 'r15', class: 'mb-5' })}>Past rescues</Text>

      <FlatList
        data={DATA}
        //@ts-ignore
        keyExtractor={el => el._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }: any) => (
          <TouchableOpacity
            onPress={() => handleBottlePress(item)}
            disabled={buttonDisabled}
            style={{
              backgroundColor: '#f8f8f8',
              paddingVertical: 15,
              paddingHorizontal: 20,
              borderRadius: 15,
              flexDirection: 'row',
              marginBottom: 10,
              alignItems: 'center',
            }}>
            <Image
              style={{ height: 45, width: 45, borderRadius: 50 }}
              source={{
                uri: item?.user?.photo?.mediaId
                  ? getImageLink(item.user?.photo?.mediaId)
                  : PROFILE_PLACEHOLDER_IMG ,
              }}
            />

            <View
              style={{
                flexDirection: 'row',
                flexShrink: 1,
                alignItems: 'center',
              }}>
              <Text
                className={text({
                  type: 'r15',
                  class: 'ml-4 flex-1 font-Medium',
                })}
                style={{ color: '#595959' }}>
                {!!item?.isDelivered ? getDate(item?.deliveryDate) : 'pending'}
              </Text>
              <Text className={text({ type: 'r15', class: 'ml-4' })}>
                {getPlasticCounts(item.plastics)}x
              </Text>

              <Image
                style={{ height: 35, width: 30 }}
                resizeMode="contain"
                source={require('../../../../assets/images/bottle.png')}
              />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default PlasticRescue;
