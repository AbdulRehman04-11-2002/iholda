import React, { useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList, StyleSheet } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { TextInput } from 'react-native';
import SelectItemList from './SelectItemList';
import socketService from '../../../services/client/Socket';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import { SOCKET_EVENTS } from '../../../services/socket/events';


interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  menuID: string;
  SellBrowseModals: any;
}

export const SelectItemModal = ({ isVisible, setIsVisible, menuID, SellBrowseModals }: Props) => {
  const [globalClickCount, setGlobalClickCount] = useState<any>(0);
  const [itemClickNumbers, setItemClickNumbers] = useState<any>({});
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [selectedItemIds, setSelectedItemIds] = useState<any>([]);
  const [searchText, setSearchText] = useState('');

  const { channelName } = useSelector((state: any) => state.goLive);

  const { data, isLoading } = useRestaurantMenuQuery(menuID);
  console.log(menuID, 'menuUd');
  console.log(data, 'menuKelie');
  const menus = data?.data?.products || [];
  console.log(menus, 'selectProducts');
  // Get placeholder image based on item name
  const getPlaceholderImage = name => {
    const placeholders = {
      mobile: 'https://placehold.co/200x200/gray/white?text=Mobile',
      jeans: 'https://placehold.co/200x200/blue/white?text=Jeans',
      shirt: 'https://placehold.co/200x200/green/white?text=Shirt',
    };

    return (
      placeholders[name.toLowerCase()] || 'https://placehold.co/200x200/gray/white?text=Product'
    );
  };

  const handlePress = (item: any) => {
    // Use _id instead of id for consistency
    const itemId = item._id;

    setGlobalClickCount((prevCount: any) => prevCount + 1);
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      newNumbers[itemId] = globalClickCount + 1;
      return newNumbers;
    });

    // Check if item is already selected to avoid duplicates
    if (!selectedItemIds.includes(itemId)) {
      setSelectedItems((prevItems: any) => [...prevItems, item]);
      setSelectedItemIds((prevIds: any) => [...prevIds, itemId]);
    }
  };

  const handleRemove = (itemId: any) => {
    setSelectedItems((prevItems: any) => prevItems.filter((item: any) => item._id !== itemId));
    setSelectedItemIds((prevIds: any) => prevIds.filter((id: any) => id !== itemId));

    // Remove from click numbers as well
    setItemClickNumbers((prevNumbers: any) => {
      const newNumbers: any = { ...prevNumbers };
      delete newNumbers[itemId];
      return newNumbers;
    });
  };

  const filteredMenus = menus?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const addMenu = () => {
    console.log(selectedItemIds, 'aDDEd');
    const menuData = {
      channel: channelName,
      menuId: selectedItemIds, // Use the array of selected IDs
    };
    console.log(menuData, 'AddmenuData');
    socketService.emit(SOCKET_EVENTS.ADD_MENU, menuData);
    setIsVisible(false);
    SellBrowseModals(false);
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => {
        setIsVisible(false);
        SellBrowseModals(false);
      }}
      onBackButtonPress={() => {
        setIsVisible(false);
        SellBrowseModals(false);
      }}
      className="flex-1 m-0"
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View style={{ paddingHorizontal: 26, paddingTop: 15 }}>
            <View className="flex-row justify-between items-center">
              <TouchableOpacity
                onPress={() => {
                  setIsVisible(false);
                  SellBrowseModals(false);
                }}
              >
                <AntDesign name="close" size={20} color="black" />
              </TouchableOpacity>
              <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
                Select items
              </Text>
              <View />
            </View>
            <View className="py-[16px] flex-row items-center">
              <View className="absolute left-[18px] z-50">
                <AntDesign name="search1" color="#A6A6AA" size={18} />
              </View>
              <TextInput
                placeholder="Search items..."
                placeholderTextColor="#CBCBD4"
                value={searchText}
                onChangeText={setSearchText}
                className="font-Regular w-full text-[#000] text-[14px] leading-[18px] py-[12px] pl-[47px] pr-[18px] border border-[#CBCBD4] rounded-full bg-[#F8F7FA]"
              />
            </View>
          </View>

          {isLoading ? (
            <View className="flex-1 justify-center items-center py-8">
              <Text className="text-black">Loading items...</Text>
            </View>
          ) : filteredMenus.length ? (
            <FlatList
              data={filteredMenus}
              keyExtractor={(item: any) => item._id}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
              renderItem={({ item }: any) => {
                const isSelected = selectedItemIds.includes(item._id);
                return (
                  <View style={{ flex: 1, maxWidth: '50%', paddingHorizontal: 6, marginBottom: 16 }}>
                    <TouchableOpacity
                      style={{
                        borderWidth: isSelected ? 2 : 0,
                        borderColor: isSelected ? '#00B2EB' : 'transparent',
                        borderRadius: 8,
                        padding: 4,
                      }}
                      onPress={() => handlePress(item)}
                    >
                      <View className="items-center">
                        <Image
                          source={{
                            uri: item?.variants?.[0]?.image?.[0]
                              || (item?.photos?.[0]?.mediaId
                                ? getImageLink(item.photos[0].mediaId)
                                : undefined),
                          }}
                          style={{
                            width: '100%',
                            aspectRatio: 1,
                            borderRadius: 8,
                            backgroundColor: '#F0F0F0',
                          }}
                          resizeMode="cover"
                        />

                      <Text
                        className="text-black text-center mt-2 font-medium text-[12px]"
                        numberOfLines={1}
                      >
                        {item?.name}
                      </Text>

                      <Text className="text-black text-center font-bold text-[11px]">
                        {item?.variants?.[0]?.price
                          ? `$${item.variants[0].price.toFixed(2)}`
                          : ''}
                      </Text>

                      {isSelected && (
                        <View className="absolute top-1 right-1 bg-[#00B2EB] rounded-full w-6 h-6 justify-center items-center">
                          <Text className="text-white font-bold">
                            {selectedItemIds.indexOf(item._id) + 1}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                  </View>
                );
              }}
            />
          ) : (
            <View className="flex-1 justify-center items-center py-8">
              <Text className="text-black">No items found.</Text>
            </View>
          )}

          {selectedItems.length > 0 && (
            <View style={styles.selectedItemsContainer}>
              <View className="bg-[#F2F2F2] p-[25px]">
                <Text className="text-black font-bold mb-2">
                  Selected Items ({selectedItems.length})
                </Text>
                <FlatList
                  data={selectedItems}
                  keyExtractor={item => item?._id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item, index }) => {
                    return (
                      <View className="mr-[11.33px]">
                        <View className="bg-white w-[60px] rounded-[8px] p-[2px] overflow-hidden">
                          <TouchableOpacity
                            onPress={() => handleRemove(item?._id)}
                            className="w-[20px] h-[20px] rounded-full absolute z-50 right-0 top-0 bg-white justify-center items-center border border-black"
                          >
                            <Text className="text-black text-center">×</Text>
                          </TouchableOpacity>

                          <Image
                            source={{
                              uri: item?.variants?.[0]?.image?.[0]
                                || (item?.photos?.[0]?.mediaId
                                  ? getImageLink(item.photos[0].mediaId)
                                  : undefined),
                            }}
                            style={{ width: 56, height: 56, borderRadius: 4, backgroundColor: '#F0F0F0' }}
                            resizeMode="cover"
                          />

                          <View className="py-[4px] flex-row justify-between items-center">
                            <View className="gap-[1.89px] items-center w-full">
                              <Text
                                className="font-medium text-[10px] text-[#000] text-center"
                                numberOfLines={1}
                              >
                                {item?.name}
                              </Text>
                              <Text className="font-bold text-[8px] text-[#00B2EB]">
                                #{index + 1}
                              </Text>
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
                  onPress={addMenu}
                  className="py-[12px] px-[60px] bg-white rounded-[20.21px]"
                >
                  <Text className="text-black font-medium text-[13.22px]">Confirm Items</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  selectedItemsContainer: {
    borderColor: '#ccc',
    height: 'auto',
    backgroundColor: '#000',
  },
});
