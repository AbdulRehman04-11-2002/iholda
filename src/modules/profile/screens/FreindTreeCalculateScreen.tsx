import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Fontisto from 'react-native-vector-icons/Fontisto';
import { text } from '../../../theme/text';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';
import Toast from 'react-native-toast-message';
import { useSelector, useDispatch } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import { setUserInfo } from '../../../store/auth/userSlice';
import { formatNumberInUnits } from '../containers/Community';
import Screen from '../../../components/Screen';
import { useExchangeApplesMutation } from '../../../api/profile/profile.mutation';
import { getApiErrorMessage } from '../../../api/client/error';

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
    item: '.',
    icon: false,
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

const conversionRate = 0.1; // Example conversion rate: 10 apples = 1 CP

const FriendTreeCalculateScreen = ({ navigation }: any) => {
  const [convertToCP, setConvertToCP] = useState(true);
  const [totalAmount, setTotalAmount] = useState('');
  const [convertedValue, setConvertedValue] = useState('');
  const user = useSelector(userSelector).user;
  const dispatch = useDispatch();
  const exchangeMutation = useExchangeApplesMutation();

  const handleEmptyInputs = () => {
    setTotalAmount('');
    setConvertedValue('');
  };

  const handleConvert = async () => {
    handleEmptyInputs();
    try {
      const reqBody = {
        amount: totalAmount,
        convertFrom: convertToCP ? 'apples' : 'CP',
        convertTo: convertToCP ? 'CP' : 'apples',
      };
      const result: any = await exchangeMutation.mutateAsync(reqBody);

      if (result) {
        Toast.show({
          type: 'success', // Correct toast type for success
          text1: 'Conversion Completed',
          text2: 'The conversion has been done successfully',
        });

        // Update the user counts based on conversion
        const updatedUserData = { ...user };
        if (convertToCP) {
          updatedUserData.appleCount -= parseFloat(totalAmount);
          updatedUserData.cp += parseFloat(result.data.convertedAmount);
        } else {
          updatedUserData.cp -= parseFloat(totalAmount);
          updatedUserData.appleCount += parseFloat(result.data.convertedAmount);
        }
        dispatch(setUserInfo(updatedUserData));
      }
    } catch (error) {
      console.log('🚀 ~ handleConvert ~ error:', error);
      Toast.show({
        type: 'error',
        text1: 'Conversion failed',
        text2: getApiErrorMessage(error, 'An error occurred'),
      });
    }
  };

  useEffect(() => {
    handleEmptyInputs();
  }, [convertToCP]);

  const handleValues = (val: any) => {
    if (val === 'delete') {
      setTotalAmount('');
      setConvertedValue('');
      return;
    }
    setTotalAmount(prevValue => {
      // Prevent leading zero unless the total value is exactly '0'
      if (prevValue === '0') {
        return val;
      }

      // Prevent more than 6 digits
      if (prevValue.length >= 6 && val !== '.') {
        Toast.show({
          type: 'warning',
          text1: 'More than 6 digits not allowed',
        });
        return prevValue;
      }

      if (val === '.' && prevValue.includes('.')) {
        return prevValue;
      }

      const newValue = prevValue + val;

      // Update converted value based on conversion rate
      const converted = convertToCP
        ? (parseFloat(newValue) * conversionRate).toFixed(1)
        : (parseFloat(newValue) / conversionRate).toFixed(1);
      setConvertedValue(converted);

      // Add the new value
      return newValue;
    });
  };

  return (
    <Screen background='#f6f6f6'>
      <View className="py-8 px-5">
        <View className="flex-row items-center justify-between">
          <Fontisto name="arrow-left-l" size={25} onPress={() => navigation.goBack()} />
          <View className="flex-row items-center">
            <Text>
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
            <View>
              <View className="flex-row items-center justify-between">
                <View className="flex-row justify-center items-center space-x-3 ml-[10%]">
                  {convertToCP ? (
                    <>
                      <Image
                        source={require('../../../../assets/images/apple.png')}
                        className="w-8 h-10"
                      />
                    </>
                  ) : (
                    <Text className={text({ type: 'b24' })}>CP</Text>
                  )}
                  <SimpleLineIcons
                    name="arrow-down"
                    size={30}
                    onPress={() => setConvertToCP(!convertToCP)}
                  />
                </View>
                <TouchableOpacity className="border border-black w-40 h-14 px-4 py-2 items-center justify-center rounded-lg">
                  <Text className={text({ type: 'b18' })}>{totalAmount}</Text>
                </TouchableOpacity>
              </View>
              <View className="w-full h-[1px] bg-black my-5" />
              <View className="flex-row items-center space-x-3 ml-[10%] justify-between">
                {convertToCP ? (
                  <View className="flex-row space-x-3">
                    <Text className={text({ type: 'b24', class: 'text-center' })}>CP</Text>
                    <SimpleLineIcons
                      name="arrow-down"
                      size={30}
                      onPress={() => setConvertToCP(!convertToCP)}
                    />
                  </View>
                ) : (
                  <View className="flex-row space-x-3">
                    <Image
                      source={require('../../../../assets/images/apple.png')}
                      className="w-8 h-10"
                    />
                    <SimpleLineIcons
                      name="arrow-down"
                      size={30}
                      onPress={() => setConvertToCP(!convertToCP)}
                    />
                  </View>
                )}
                <TouchableOpacity className="border border-black w-40 h-14 px-4 py-2 items-center justify-center rounded-lg">
                  <Text className={text({ type: 'b18' })}>{convertedValue}</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View className="pt-20 flex-row flex-wrap gap-5 justify-center items-center">
              {numberData?.map(item => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleValues(item?.item?.toString?.())}
                  className="bg-white h-20 w-20 rounded-full justify-center items-center mb-1 flex-row">
                  {item?.icon ? (
                    item?.dot ? (
                      <Entypo name="dot-single" size={24} />
                    ) : (
                      <Feather name="delete" size={24} />
                    )
                  ) : (
                    <Text className={text({ type: 'b24' })}>{item?.item}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <View className="my-5 justify-center items-center">
              <TouchableOpacity
                onPress={handleConvert}
                className="justify-center items-center bg-[#006cff] w-[70%] py-4 px-5 rounded-lg">
                <Text className={`${text({ type: 'r16' })} text-white font-black`}>Swap</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
};

export default FriendTreeCalculateScreen;
