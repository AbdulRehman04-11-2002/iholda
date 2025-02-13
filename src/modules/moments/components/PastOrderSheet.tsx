import React, { useCallback } from 'react';
import { Text, TouchableOpacity, View, Pressable, FlatList, Image } from 'react-native';
import Modal from 'react-native-modal';
import Icons from '../../../components/Icons';
import { useNavigation } from '@react-navigation/native';

const PastOrder = ({ isPastOrder, setIsPastOrder, restaurantData }: any) => {
  const navigation: any = useNavigation();

  const handleSkip = () => {
    setIsPastOrder(false);
    navigation.navigate('AddReview', { restaurantId: restaurantData?._id });
  };

  const data = [
    {
      id: 1,
      name: 'Stew beef curry with spinach',
      imageUrl: require('../../../../assets/images/shirtimg.png'),
    },
    {
      id: 2,
      name: 'Stew beef curry with spinach',
      imageUrl: require('../../../../assets/images/food.png'),
    },
    {
      id: 3,
      name: 'Stew beef curry with spinach',
      imageUrl: require('../../../../assets/food.jpg'),
    },
    {
      id: 4,
      name: 'Stew beef curry with spinach',
      imageUrl: require('../../../../assets/images/food.png'),
    },
    {
      id: 5,
      name: 'Stew beef curry with spinach',
      imageUrl: require('../../../../assets/food.jpg'),
    },
    // Add more items as needed
  ];

  const renderItem = useCallback(
    ({ item }: any) => (
      <View className="flex-row py-3 rounded-lg px-2 mt-4 items-center justify-between pr-4">
        <View className="flex-row items-center">
          <Image
            // source={{ uri: item.imageUrl }} // Use imageUrl from the data
            source={item.imageUrl}
            style={{ borderRadius: 5 }}
            className="h-[70px] w-[65px] ml-2 "
            resizeMode="cover"
          />
          <Text className="text-[#000] font-normal text-[12px] tracking-[0.2px] ml-4">
            {item.name} {/* Use name from the data */}
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            style={{
              borderColor: 'black',
              borderRadius: 20,
              borderWidth: 2,
              paddingHorizontal: 15,
              paddingVertical: 5,
            }}
            onPress={handleSkip}>
            <Text className="text-black text-[11.2px]">Select</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [navigation]
  );

  return (
    <Modal
      isVisible={isPastOrder}
      onBackdropPress={() => setIsPastOrder(false)}
      onBackButtonPress={() => setIsPastOrder(false)}
      className="justify-end m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full py-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View
            style={{ justifyContent: 'space-between', marginHorizontal: 10 }}
            className="flex-row items-center w-full">
            <Pressable onPress={() => setIsPastOrder(false)} className="ml-15">
              <Icons.CrossIcon />
            </Pressable>
            <Text className="text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Select Past Order
            </Text>
            <TouchableOpacity onPress={handleSkip}>
              <Text
                style={{ color: '#727272', fontSize: 16, marginRight: 20, fontStyle: 'italic' }}>
                Skip
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              width: '100%',
              borderBottomColor: '#E3E3E3',
              borderWidth: 0.5,
              marginTop: 10,
            }}></View>
          <View className="mt-10">
            <FlatList
              data={data} // Use the data array
              showsVerticalScrollIndicator={false}
              keyExtractor={item => item.id.toString()}
              renderItem={renderItem}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default PastOrder;
