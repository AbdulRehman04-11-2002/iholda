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
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';

const SelectItems = ({ navigation, route }: any) => {
  const [globalClickCount, setGlobalClickCount] = useState<any>(0);
  const [itemClickNumbers, setItemClickNumbers] = useState<any>({});
  const [foodItems, setFoodItems] = useState<any>([]);
  const [menuId, setMenuID] = useState<any>([]);
  const [searchText, setSearchText] = useState('');

  const { menuID } = route?.params;
  const { data } = useRestaurantMenuQuery(menuID);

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
    setGlobalClickCount((prevCount: any) => (prevCount > 0 ? prevCount - 1 : 0));
  };

  // Create default placeholder image for products without photos
  const defaultImage = 'https://picsum.photos/200';

  return (
    <View style={styles.screen}>
      <View style={styles.headerWrap}>
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text className="font-Regular text-[14.15px] tracking-[0.54px] text-black">
              Select items
            </Text>
          }
        />
        <View style={styles.searchWrap}>
          <AntDesign
            name="search1"
            color="#A6A6AA"
            size={18}
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search items..."
            placeholderTextColor="#CBCBD4"
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {filteredProducts.length ? (
            filteredProducts.map((item: any) => {
              const clickNumber = itemClickNumbers[item._id];
              const preparedItem = {
                ...item,
                id: item._id,
                price:
                  item.variants &&
                  item.variants[0]?.price &&
                  `${item.variants[0].price}`,
                photos: item.variants?.[0]?.image ?? item.photos ?? [],
              };

              return (
                <View key={item._id} style={styles.gridItem}>
                  <SelectItemList
                    handlePress={handlePress}
                    clickNumber={clickNumber}
                    item={preparedItem}
                  />
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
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
                        className="w-[14px] h-[14px] rounded-full absolute z-50 right-[1px] justify-center items-center border border-black"
                      >
                        <View className="w-[5px] bg-[#292D32] h-[2.5px]" />
                      </TouchableOpacity>

                      {/* Use 0th variant image, then photos[0], then placeholder */}
                      {(() => {
                        const img =
                          item?.variants?.[0]?.image?.[0] ??
                          (typeof item?.photos?.[0] === 'string'
                            ? item.photos[0]
                            : item?.photos?.[0]?.mediaId);
                        const uri =
                          typeof img === 'string' && img.startsWith('http')
                            ? img
                            : defaultImage;
                        return (
                          <Image
                            source={{ uri }}
                            className="items-center rounded-tl-[3.78px] rounded-tr-[3.78px] h-[30.53px]"
                          />
                        );
                      })()}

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
              className="py-[12px] px-[60px] bg-white rounded-[20.21px]"
            >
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
  screen: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerWrap: {
    paddingHorizontal: 26,
    paddingVertical: 15.5,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 4,
    position: 'relative',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: 18,
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    height: 48,
    paddingVertical: 12,
    paddingLeft: 47,
    paddingRight: 18,
    borderWidth: 1,
    borderColor: '#CBCBD4',
    borderRadius: 28,
    backgroundColor: '#F8F7FA',
    fontSize: 13.6,
    color: '#292D32',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 27,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '30%',
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  selectedItemsContainer: {
    borderColor: '#ccc',
    height: 'auto',
    backgroundColor: '#000',
  },
});
