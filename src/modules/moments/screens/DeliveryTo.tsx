import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { sW } from '../../../utils/helpers';
import { SPACING } from '../../../utils/constants';
import { useNavigation } from '@react-navigation/native';
import PillBtn from '../components/PillBtn';

const DeliveryTo = () => {
  const navigation: any = useNavigation();
  const [selectedIndex, setselectedIndex] = useState(0);
  const renderItem = ({ item, index: i }: any) => {
    const isSelected = selectedIndex === i;
    return (
      <TouchableOpacity
        // onPress={() => onPressItem(e)}
        className={`flex-row py-3 rounded-lg mt-2 items-center justify-between pr-4 ${
          isSelected && 'bg-[#F8F8F8]'
        }`}>
        <View className="flex-row items-center">
          <Image
            source={{ uri: 'https://picsum.photos/200' }}
            className="h-10 w-10 rounded-full ml-2"
            resizeMode="cover"
          />
          <Text className="text-[#000] font-medium text-[15.29px] ml-2">Esther Howard</Text>
        </View>
        <PillBtn
          lbl={isSelected ? 'selected' : 'select'}
          bg={isSelected ? '#30C04F' : '#fff'}
          tClr={isSelected ? '#fff' : '#000'}
          onPress={() => setselectedIndex(i)}
          isSelected={isSelected}
          style={{
            width: 'auto',
            paddingHorizontal: SPACING,
            paddingVertical: SPACING / 3,
          }}
        />
      </TouchableOpacity>
    );
  };
  return (
    <View className='bg-white py-5 w-full rounded-t-3xl h-full'>
      <View className='flex-row justify-between items-center mx-4 mb-2'>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <View className="flex-row items-center content-center">
            <AntDesign name="left" size={20} color="black" />
            <Text className="text-black">Back</Text>
          </View>
        </TouchableOpacity>
        <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
          Delivery to
        </Text>
        <View className="px-3" />
      </View>

      <View className="my-4 h-[1px] bg-gray-300" />
      <TextInput
        placeholder="Search user"
        className="text-base text-black bg-[#f3f2f2] m-4 px-4 h-10 rounded-3xl"
        placeholderTextColor="gray"
      />
      <FlatList
        data={[1, 2, 3, 4, 5]}
        keyExtractor={(_, index) => index.toLocaleString()}
        renderItem={renderItem}
        //   onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.7}
        //   ListFooterComponent={() =>
        //     isFetchingNextPage ? (
        //       <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
        //     ) : null
        //   }
      />
    </View>
  );
};

export default DeliveryTo;

const styles = StyleSheet.create({
  contentContainer: {
    backgroundColor: 'white',
    paddingVertical: 20,
    width: '100%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: SPACING,
    marginBottom: SPACING / 2,
  },
});
