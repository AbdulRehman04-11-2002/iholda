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
import { useQuery } from '@tanstack/react-query';
import { restaurantsApi } from '../../../api/restaurants/restaurants.api';

const SelectItems = ({ navigation, route }: any) => {
  const [globalClickCount, setGlobalClickCount] = useState<any>(0);
  const [itemClickNumbers, setItemClickNumbers] = useState<any>({});
  const [foodItems, setFoodItems] = useState<any>([]);
  const [menuId, setMenuID] = useState<any>([]);
  const [searchText, setSearchText] = useState('');

  const { menuID } = route?.params;
  const { data } = useQuery({
    queryKey: ['restaurantMenu', menuID],
    queryFn: () => restaurantsApi.getRestaurantMenu(menuID),
  });
  
  // Use products array from API response
  const products = data?.data?.products || [];
  
  // Filter products based on search text
  const filteredProducts = products?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handlePress = (itemId: any, item: any) => {
    // Increment the global counter
    setGlobalClickCount((prevCount: any) => prevCount + 1);
    
    // Assign current counter value to the item
    const currentClickCount = globalClickCount + 1;
    
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      newNumbers[itemId] = currentClickCount;
      return newNumbers;
    });
    
    setFoodItems((prevItems: any) => [...prevItems, item]);
    setMenuID((prevItems: any) => [...prevItems, item?._id]);
  };

  const handleRemove = (itemId: any) => {
    // When removing an item, we need to:
    // 1. Find the number that was assigned to this item
    const removedNumber = itemClickNumbers[itemId];
    
    // 2. Remove it from foodItems
    setFoodItems((prevItems: any) => prevItems.filter((item: any) => item._id !== itemId));
    
    // 3. Remove it from menuId
    setMenuID((prevItems: any) => prevItems.filter((id: any) => id !== itemId));
    
    // 4. Remove it from itemClickNumbers
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      delete newNumbers[itemId];
      
      // Update other item numbers that are higher than the removed one
      Object.keys(newNumbers).forEach(key => {
        if (newNumbers[key] > removedNumber) {
          newNumbers[key] -= 1;
        }
      });
      
      return newNumbers;
    });
    
    // 5. Decrement the global counter
    setGlobalClickCount((prevCount: any) => 
      prevCount > 0 ? prevCount - 1 : 0
    );
  };

  // Create default placeholder image for products without photos
  const defaultImage = 'https://picsum.photos/200';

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
            placeholder="Search items..."
            placeholderTextColor="#CBCBD4"
            value={searchText}
            onChangeText={setSearchText}
            className="font-Regular w-full text-[#CBCBD4] text-[13.6] leading-[18.1] py-[14px] pl-[47px] pr-[18px] border border-[#CBCBD4] rounded-[56.24px] bg-[#F8F7FA]"
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-[27px] flex-row flex-wrap justify-between">
          {filteredProducts.length ? (
            filteredProducts.map((item: any) => {
              const clickNumber = itemClickNumbers[item._id];
              // Prepare the item with necessary properties for SelectItemList
              const preparedItem = {
                ...item,
                id: item._id, // Ensure id is available for key prop
                price: item.variants && item.variants[0]?.price 
                  && `${item.variants[0].price}`,
                photos: item.photos || [] // Initialize empty photos array if not present
              };
              
              return (
                <View key={item._id} style={{ width: '30%', marginBottom: 10 }}>
                  <SelectItemList 
                    handlePress={handlePress} 
                    clickNumber={clickNumber} 
                    item={preparedItem} 
                  />
                </View>
              );
            })
          ) : (
            <View className="flex-1 justify-center items-center">
              <Text className="text-black">No products found.</Text>
            </View>
          )}
        </View>
      </ScrollView>
      
      {foodItems?.length > 0 && (
        <View style={styles.selectedItemsContainer}>
          <View className="bg-[#F2F2F2] p-[25px]">
            <FlatList
              data={foodItems}
              keyExtractor={item => item?._id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => {
                return (
                  <View className="mr-[11.33px]">
                    <View className="bg-white w-[44px] rounded-[3.78px] p-[0.94px] overflow-hidden">
                      <TouchableOpacity
                        onPress={() => handleRemove(item?._id)}
                        className="w-[14px] h-[14px] rounded-full absolute z-50 right-[1px] justify-center items-center border border-black">
                        <View className="w-[5px] bg-[#292D32] h-[2.5px]" />
                      </TouchableOpacity>
                      
                      {/* Handle the case where photos might not exist */}
                      {item?.photos && item?.photos[0] ? (
                        <Image
                          source={{ uri: item?.photos[0]}}
                          className="items-center rounded-tl-[3.78px] rounded-tr-[3.78px] h-[30.53px]"
                        />
                      ) : (
                        <Image
                          source={{ uri: defaultImage }}
                          className="items-center rounded-tl-[3.78px] rounded-tr-[3.78px] h-[30.53px]"
                        />
                      )}
                      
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
                  foodeItem: foodItems,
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
    // Removed unused styles
  },
});
