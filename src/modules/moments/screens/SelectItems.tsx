import {
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import CustomHeader from '../../../components/Header/CustomHeader';
import AntDesign from 'react-native-vector-icons/AntDesign';
import SelectItemList from '../components/SelectItemList';
import { AnyIfEmpty } from 'react-redux';
import { useQuery } from 'react-query';
import Api from '../../../services/Api';
import { getImageLink } from '../helpers/imageHelpers';

const foodData = [
  {
    id: '1',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '2',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '3',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '4',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '5',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '6',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '7',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '8',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '9',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '10',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '11',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '12',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '13',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '14',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '15',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '16',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '17',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
  {
    id: '18',
    image: require('../../../../assets/images/food-icon.png'),
    name: 'Item name here',
    price: '1500cfa',
  },
];

const SelectItems = ({ navigation, route }: any) => {
  const [globalClickCount, setGlobalClickCount] = useState<any>(0);
  const [itemClickNumbers, setItemClickNumbers] = useState<any>({});
  const [foodeItem, setFoodItem] = useState<any>([]);
  const [menuId, setMenuID] = useState<any>([]);
  const [searchText, setSearchText] = useState('');

  const { menuID } = route?.params;

  const { data } = useQuery('restaurantMenu', () => Api.getRestaurantMenu(menuID));
  console.log('🚀 ~ SelectItems ~ data:', data?.data?.products);
  const menus = data?.data?.products || [];
  const filteredMenus = menus?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );
  const handlePress = (itemId: any, item: any) => {
    setGlobalClickCount((prevCount: any) => prevCount + 1);
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      newNumbers[itemId] = globalClickCount + 1;
      return newNumbers;
    });
    setFoodItem((prevItems: any) => [...prevItems, item]);
    setMenuID((prevItems: any) => [...prevItems, item?._id]);
  };

  const handleRemove = (itemId: any) => {
    setFoodItem((prevItems: any) => prevItems.filter((item: any) => item._id !== itemId));
    setMenuID((prevItems: any) => prevItems.filter((item: any) => item !== itemId));
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      delete newNumbers[itemId];
      return newNumbers;
    });
  };
  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={{ paddingHorizontal: 26, paddingTop: 15 }}>
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text className="font-extrabold text-[13.6px] leading-[13.6] text-black">
              Select items
            </Text>
          }
        />
        <View className="py-[38px] flex-row items-center">
          <View className="absolute left-[18px] z-50">
            <AntDesign name="search1" color="#A6A6AA" size={18} />
          </View>
          <TextInput
            placeholder="Search Coffee.."
            placeholderTextColor="#CBCBD4"
            value={searchText}
            onChangeText={setSearchText}
            className="font-Regular w-full text-[#CBCBD4] text-[13.6] leading-[18.1] py-[14px] pl-[47px] pr-[18px] border border-[#CBCBD4] rounded-[56.24px] bg-[#F8F7FA]"
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-[27px] flex-row flex-wrap justify-between">
          {filteredMenus.length ? (
            filteredMenus.map((item: any) => {
              const clickNumber = itemClickNumbers[item.id];
              return (
                <View key={item.id} style={{ width: '30%', marginBottom: 10 }}>
                  <SelectItemList handlePress={handlePress} clickNumber={clickNumber} item={item} />
                </View>
              );
            })
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-black">No menus found.</Text>
            </View>
          )}
        </View>
      </ScrollView>
      {foodeItem?.length > 0 && (
        <View style={styles.selectedItemsContainer}>
          <View className="bg-[#F2F2F2] p-[25px]">
            <FlatList
              data={foodeItem}
              keyExtractor={item => item?.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => {
                return (
                  <View className="mr-[11.33px]">
                    <View className="bg-white w-[44px] rounded-[3.78px] p-[0.94px] overflow-hidden">
                      <TouchableOpacity
                        onPress={() => handleRemove(item?._id)}
                        className="w-[8.66px] h-[8.66px] rounded-full absolute z-50 right-[1px] justify-center items-center border border-black">
                        <View className="w-[3.46px] bg-[#292D32] h-[1px]" />
                      </TouchableOpacity>
                      <Image
                        // source={item?.image}
                        source={{ uri: getImageLink(item?.photos[0]?.mediaId) }}
                        className="items-center rounded-tl-[3.78px] rounded-tr-[3.78px] h-[30.53px]"
                      />
                      <View className="py-[4px] flex-row justify-between items-center">
                        <View className="gap-[1.89px] items-center">
                          <Text className="font-Regular text-[3.78px] text-[#A3A3A3]">
                            {item?.name}
                          </Text>
                          <Text className="font-medium text-[7.55px] text-[#000]">{`00${
                            index + 1
                          }`}</Text>
                        </View>
                        <View className="w-[7.55px] h-[7.55px] border border-black rounded-full justify-center items-center">
                          <View className="w-[4.23px] h-[4.23px] rounded-full bg-black" />
                        </View>
                      </View>
                    </View>
                  </View>
                );
              }}
            />
          </View>
          <View className="bg-[#000] py-[23.15px] justify-center items-center">
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('GoliveCameraStart', {
                  sellLive: true,
                  foodeItem,
                  menuId,
                  menuID,
                })
              }
              className="py-[12px] px-[60px] bg-white rounded-[20.21px]">
              <Text className="text-black font-medium text-[13.22px]">Next</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default SelectItems;

const styles = StyleSheet.create({
  selectedItemsContainer: {
    borderColor: '#ccc',
    height: 'auto',
    backgroundColor: '#000',
  },
  selectedItem: {
    // flexDirection: 'row',
    // justifyContent: 'space-between',
    // alignItems: 'center',
    // marginBottom: 5,
  },
});
