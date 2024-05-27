import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { text } from '../../../theme/text';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { formatNumberInUnits } from '../containers/Community';

const numberData = [
  {
    id: 1,
    item: 1,
  },
  {
    id: 2,
    item: 2,
  },
  {
    id: 3,
    item: 3,
  },
  {
    id: 4,
    item: 4,
  },
  {
    id: 5,
    item: 5,
  },
  {
    id: 6,
    item: 6,
  },
  {
    id: 7,
    item: 7,
  },
  {
    id: 8,
    item: 8,
  },
  {
    id: 9,
    item: 9,
  },
  {
    id: 10,
    item: 'dot',
    icon: true,
    dot: true,
  },
  {
    id: 11,
    item: 0,
  },
  {
    id: 12,
    item: 'delete',
    icon: true,
  },
];

const FreindTreeCalculateScreen = ({ navigation }: any) => {
  const [appleValue, setAppleValue] = React.useState(false);
  const [usdValue, setUsdValue] = React.useState(false);
  const [usdCP, setUsdCP] = React.useState(false);
  const [totalApples, setTotalApples] = React.useState('');
  const { user }: any = useSelector(userSelector);

  const handleConvertApple = async () => {
    try {
      const reqBody = {
        apples: totalApples,
        convertTo: !usdCP ? 'CFA' : 'CP', // CP or CFA
      };
      const result: any = await Api.ExchangeApple(reqBody);
      setUsdValue(result?.data?.convertedAmount || 10); //replace with actual key from api
      console.log('🚀 ~ handleConvertApple ~ result:', result);
    } catch (error) {
      console.log('🚀 ~ handleConvertApple ~ error:', error);
    }
  };

  const handleValues = (val: any) => {
    if (val === 'delete') {
      setTotalApples('');
      return;
    }
    setTotalApples(prevValue => {
      // Prevent leading zero unless the total value is exactly '0'
      if (prevValue === '0') {
        return val;
      }

      // Prevent more than 6 digits
      if (prevValue.length >= 6) {
        Toast.show({
          type: 'warning',
          text1: 'more than 6 digits not allowed',
        });
        return prevValue;
      }

      // Add the new value
      return prevValue + val;
    });
  };

  const handleSwap = () => {
    handleConvertApple();
  };
  return (
    <View className="flex-1 bg-[#f6f6f6]">
      <View className="py-8 px-5">
        <View className={`flex-row items-center justify-between`}>
          <Fontisto name="arrow-left-l" size={25} onPress={() => navigation.goBack()} />
          <View className="flex-row items-center">
            <Text className={``}>
              <Text className="font-black">CP</Text>
              {formatNumberInUnits(user?.cp)} |{' '}
              <Image source={require('../../../../assets/images/apple.png')} className="w-4 h-5" />{' '}
              {user?.appleCount || 0}{' '}
            </Text>
          </View>
        </View>
      </View>
      <ScrollView style={{ flex: 1 }}>
        <View className="flex-1">
          <View className="px-8 mt-5">
            <View className="">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-5">
                  <Image
                    source={require('../../../../assets/images/apple.png')}
                    className="w-8 h-10"
                  />
                  <SimpleLineIcons name="arrow-down" size={30} />
                </View>
                <TouchableOpacity className="border border-black w-40 h-14 px-4 py-2 items-center justify-center rounded-lg">
                  <Text className={`${text({ type: 'b18' })}`}>{totalApples}</Text>
                </TouchableOpacity>
              </View>
              <View className="w-full h-[1px] bg-black my-5" />
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Text className={`${text({ type: 'b30' })}`}>{!usdCP ? 'CFA' : 'CP'}</Text>
                  <SimpleLineIcons name="arrow-down" size={30} onPress={() => setUsdCP(!usdCP)} />
                </View>
                <TouchableOpacity className="border border-black w-40 h-14 px-4 py-2 items-center justify-center rounded-lg">
                  <Text className={`${text({ type: 'b18' })}`}>{usdValue}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View className="pt-20 flex-row flex-wrap gap-5 justify-center items-center">
              {numberData?.map(item => {
                return (
                  <TouchableOpacity
                    onPress={() => handleValues(item?.item?.toString?.())}
                    className="bg-white h-20 w-20 rounded-full justify-center items-center mb-1 flex-row">
                    {item?.icon ? (
                      item?.dot ? (
                        <Entypo name="dot-single" size={24} />
                      ) : (
                        <Feather name="delete" size={24} />
                      )
                    ) : (
                      <Text className={`${text({ type: 'b24' })}`}>{item?.item}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
            <View className="my-5 justify-center items-center">
              <TouchableOpacity
                onPress={handleSwap}
                className="justify-center items-center bg-[#006cff] w-[70%] py-4 px-5 rounded-lg">
                <Text className={`${text({ type: 'r16' })} text-white font-black`}>Swap</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default FreindTreeCalculateScreen;

const styles = StyleSheet.create({});
