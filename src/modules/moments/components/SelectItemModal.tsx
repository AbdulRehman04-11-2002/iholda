import React, { useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList, StyleSheet } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Api from '../../../services/Api';
import { useQuery } from 'react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { TextInput } from 'react-native';
import { ScrollView } from 'react-native';
import SelectItemList from './SelectItemList';
import socketService from '../../../services/Socket';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  menuID: string;
  SellBrowseModals: any;
}

export const SelectItemModal = ({ isVisible, setIsVisible, menuID, SellBrowseModals }: Props) => {
  const [globalClickCount, setGlobalClickCount] = useState<any>(0);
  const [itemClickNumbers, setItemClickNumbers] = useState<any>({});
  const [foodeItem, setFoodItem] = useState<any>([]);
  const [menuId, setMenuID] = useState<any>([]);
  const [searchText, setSearchText] = useState('');

  const { channelName } = useSelector((state: any) => state.goLive);

  const { data } = useQuery('restaurantMenu', () => Api.getRestaurantMenu(menuID));
  const menus = data?.data?.cartpoMenus || [];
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

  const filteredMenus = menus?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const addMenu = () => {
    const menuData = {
      channel: channelName,
      menuId: menuId,
    };
    socketService.emit(`add-menu`, menuData);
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
      className="flex-1 m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View style={{ paddingHorizontal: 26, paddingTop: 15 }}>
            <View className="flex-row justify-between items-center">
              <TouchableOpacity
                onPress={() => {
                  setIsVisible(false);
                  SellBrowseModals(false);
                }}>
                <AntDesign name="close" size={20} color="black" />
              </TouchableOpacity>
              <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
                Select items
              </Text>
              <View />
            </View>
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
                      <SelectItemList
                        handlePress={handlePress}
                        clickNumber={clickNumber}
                        item={item}
                      />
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
                  onPress={addMenu}
                  className="py-[12px] px-[60px] bg-white rounded-[20.21px]">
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
  selectedItem: {
    // flexDirection: 'row',
    // justifyContent: 'space-between',
    // alignItems: 'center',
    // marginBottom: 5,
  },
});
