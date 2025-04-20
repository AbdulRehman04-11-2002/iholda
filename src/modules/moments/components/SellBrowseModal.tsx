import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList, ActivityIndicator } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { sW } from '../../../utils/helpers';
import { SelectItemModal } from './SelectItemModal';
import Modal from 'react-native-modal';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  menus: any[];
  menuID: string;
}

export const SellBrowseModal = ({ isVisible, setIsVisible, menus, menuID }: Props) => {
  const [searchText, setSearchText] = useState('');
  const [selectItemModal, setSelectItemModal] = useState(false);
  const SPACING = 20;
  const ItemWidth = sW / 2 - SPACING * 1.5;

  // Filter menus based on search text
  const filteredMenus = menus?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );

  // Get placeholder image based on item name
  const getPlaceholderImage = (name) => {
    // You can customize this logic to return different placeholder images
    // based on product categories or names
    const placeholders = {
      'mobile': 'https://placehold.co/200x200/gray/white?text=Mobile',
      'jeans': 'https://placehold.co/200x200/blue/white?text=Jeans',
      'shirt': 'https://placehold.co/200x200/green/white?text=Shirt',
    };
    
    return placeholders[name.toLowerCase()] || 'https://placehold.co/200x200/gray/white?text=Product';
  };

  // Get price from variants (use the first variant's price)
  const getItemPrice = (item) => {
    if (item?.variants && item.variants.length > 0) {
      const variant = Array.isArray(item.variants[0]) ? item.variants[0][0] : item.variants[0];
      return variant?.price ? `$${variant.price.toFixed(2)}` : 'Price not available';
    }
    return 'Price not available';
  };

  // Get stock availability
  const getStockStatus = (item) => {
    if (item?.variants && item.variants.length > 0) {
      const variant = Array.isArray(item.variants[0]) ? item.variants[0][0] : item.variants[0];
      return variant?.stock > 0 ? `In Stock (${variant.stock})` : 'Out of Stock';
    }
    return 'Stock unknown';
  };

  const renderItem = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={{
          width: ItemWidth,
        }}
        className="rounded-[15px] border-2 border-[#0000001a]">
        <Image
          // Use a placeholder image since photos array doesn't exist in your data
          source={{ uri: item?.photos?.[0]?.mediaId 
            ? getImageLink(item.photos[0].mediaId) 
            : getPlaceholderImage(item.name) 
          }}
          style={{ height: ItemWidth, width: ItemWidth, borderRadius: 15 }}
          resizeMode="cover"
        />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            width: '100%',
            paddingHorizontal: SPACING / 2,
            alignContent: 'center',
            alignItems: 'center',
            paddingVertical: SPACING / 2,
          }}>
          <View style={{ width: '100%' }}>
            <Text className="text-black font-[200] text-[12px]">{item?.name}</Text>
            <Text style={{ color: '#000', fontWeight: 'bold', marginTop: SPACING / 2 }}>
              {getItemPrice(item)}
            </Text>
            <Text style={{ color: item?.variants?.[0]?.stock > 0 ? 'green' : 'red', fontSize: 10 }}>
              {getStockStatus(item)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    ),
    []
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      className="flex-1 m-0">
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-[20px] w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Browse Items
            </Text>
            <View />
          </View>

          <View className="my-8">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search Items"
              customInputClass="text-black py-2"
            />
          </View>
          {!filteredMenus?.length ? (
            <View className="items-center">
              <Text className="text-black">No items found.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredMenus}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item) => item._id}
              renderItem={renderItem}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130, gap: SPACING / 2 }}
              columnWrapperStyle={{ gap: SPACING / 2 }}
            />
          )}
        </View>
        <View className="absolute bottom-10 w-full p-4">
          <TouchableOpacity
            onPress={() => {
              setSelectItemModal(true);
            }}
            className="w-full bg-[#00B2EB] rounded-[6px] h-[56px] justify-center items-center">
            <Text className="font-[500] text-[13.56px] text-white">Add More</Text>
          </TouchableOpacity>
        </View>
      </View>
      <SelectItemModal
        isVisible={selectItemModal}
        setIsVisible={setSelectItemModal}
        menuID={menuID}
        SellBrowseModals={setIsVisible}
      />
    </Modal>
  );
};