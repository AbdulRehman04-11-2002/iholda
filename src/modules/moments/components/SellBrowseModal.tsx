import React, { useCallback, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  FlatList,
  TextInput,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { SelectItemModal } from './SelectItemModal';
import Modal from 'react-native-modal';
import MoneyText from '../../../components/price/MoneyText';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  menus: any[];
  menuID: string;
  onAddMenu?: (menuIds: string[]) => void;
  onRemoveMenu?: (menuId?: string | null) => void;
}

export const SellBrowseModal = ({
  isVisible,
  setIsVisible,
  menus,
  menuID,
  onAddMenu,
  onRemoveMenu,
}: Props) => {
  const [searchText, setSearchText] = useState('');
  const [selectItemModal, setSelectItemModal] = useState(false);

  // Filter menus based on search text
  const filteredMenus = menus?.filter((item: any) =>
    item?.name?.toLowerCase().includes(searchText.toLowerCase())
  );

  // Get the first variant safely
  const getVariant = (item: any) => {
    if (item?.variants && item.variants.length > 0) {
      return Array.isArray(item.variants[0]) ? item.variants[0][0] : item.variants[0];
    }
    return null;
  };

  const getImageUri = (item: any) => {
    return (
      item?.variants?.[0]?.image?.[0] ||
      (item?.photos?.[0]?.mediaId
        ? getImageLink(item.photos[0].mediaId)
        : undefined)
    );
  };

  const renderItem = useCallback(
    ({ item, index }: any) => {
      const variant = getVariant(item);
      const imageUri = getImageUri(item);
      const itemNumber = String(index + 1).padStart(3, '0');

      return (
        <View className="flex-1 max-w-[50%] px-[2.5px] mb-[5px]">
          <View
            className="bg-white rounded-t-[15px] overflow-hidden"
            style={{
              borderWidth: 0.1,
              borderColor: '#000',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.13,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            {/* Product Image */}
            <View className="relative">
              <Image
                source={imageUri ? { uri: imageUri } : undefined}
                className="w-full rounded-t-[13px]"
                style={{ aspectRatio: 0.76, backgroundColor: '#F0F0F0' }}
                resizeMode="cover"
              />

              {/* Red number badge */}
              <View className="absolute top-[14px] left-[5px] bg-red-600 rounded-full px-[5px] py-[2px] items-center justify-center">
                <Text className="text-white text-[8px] font-bold tracking-[0.3px]">
                  #{itemNumber}
                </Text>
              </View>

              {/* Delete icon top-right */}
              <TouchableOpacity
                className="absolute top-[14px] right-[8px]"
                onPress={() => onRemoveMenu?.(item?._id)}
              >
                <AntDesign name="delete" size={18} color="red" />
              </TouchableOpacity>

              {/* Join2Save banner at bottom of image */}
              {item?.discount && (
                <View className="absolute bottom-0 left-0 right-0 bg-[#035244] h-[25px] justify-center items-center">
                  <Text className="text-[11px]">
                    <Text className="text-[#FFD000] font-bold">Join2Save</Text>
                    <Text className="text-[#FFD000]"> {item.discount}% available</Text>
                  </Text>
                </View>
              )}
            </View>

            {/* Product Details */}
            <View className="px-[7px] pt-[6px] pb-[8px]" style={{ gap: 6 }}>
              <Text className="text-black text-[11.5px]">
                Item name:{' '}
                <Text className="font-bold">{item?.name}</Text>
              </Text>
              <Text className="text-black text-[11.5px]">
                Stock available:{' '}
                <Text className="font-bold">{variant?.stock ?? 0}</Text>
              </Text>
              <Text className="text-black text-[11.5px]">
                Price:{' '}
                <MoneyText
                  amount={Number(variant?.price ?? 0)}
                  sourceCurrency="USD"
                  className="font-bold text-[11.5px] text-black"
                />
              </Text>
              <Text className="text-black text-[11.5px]">
                Total sold:{' '}
                <Text className="font-bold">{item?.totalSold ?? 0}</Text>
              </Text>
            </View>
          </View>
        </View>
      );
    },
    [onRemoveMenu]
  );

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          {/* Header */}
          <View className="px-[24px] pt-[24px] pb-[12px]">
            <View className="flex-row justify-between items-center">
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <AntDesign name="close" size={24} color="#667085" />
              </TouchableOpacity>
              <Text className="text-black text-[14px] font-Regular">Browse items</Text>
              <TouchableOpacity onPress={() => setSelectItemModal(true)}>
                <Text className="text-black text-[14px] font-bold">+ Add items</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar + % Button */}
            <View className="flex-row items-center mt-[11px]" style={{ gap: 4 }}>
              <View className="flex-1 flex-row items-center bg-[#F8F7FA] border border-[#CBCBD4] rounded-full h-[48px] px-[16px]">
                <AntDesign name="search1" size={20} color="#CBCBD4" />
                <TextInput
                  placeholder="Search items..."
                  placeholderTextColor="#CBCBD4"
                  value={searchText}
                  onChangeText={setSearchText}
                  className="flex-1 ml-[10px] text-black text-[14px]"
                  style={{ paddingVertical: 0 }}
                />
              </View>
              <TouchableOpacity className="w-[37px] h-[42px] rounded-[22px] border border-black items-center justify-center">
                <Text className="text-black text-[22px]">%</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Product Grid */}
          {!filteredMenus?.length ? (
            <View className="flex-1 items-center justify-center">
              <Text className="text-black text-[14px]">No items found.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredMenus}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              keyExtractor={(item: any) => item._id}
              renderItem={renderItem}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingHorizontal: 2, paddingBottom: 100 }}
              columnWrapperStyle={{ gap: 5 }}
            />
          )}

          {/* Bottom Add More Button */}
          <View className="absolute bottom-[58px] left-0 right-0 px-[24px]">
            <TouchableOpacity
              onPress={() => setSelectItemModal(true)}
              className="bg-[#035244] rounded-[6px] py-[20px] items-center justify-center"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.25,
                shadowRadius: 24,
                elevation: 8,
              }}
            >
              <Text className="text-white text-[13.5px] font-medium">Add More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <SelectItemModal
        isVisible={selectItemModal}
        setIsVisible={setSelectItemModal}
        menuID={menuID}
        SellBrowseModals={setIsVisible}
        onAddMenu={onAddMenu}
      />
    </Modal>
  );
};
