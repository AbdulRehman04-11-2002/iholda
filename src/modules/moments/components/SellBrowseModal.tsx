import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList } from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Api from '../../../services/Api';
import { useInfiniteQuery, useQuery } from 'react-query';
import Modal from 'react-native-modal';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import { sW } from '../../../utils/helpers';
import { SelectItemModal } from './SelectItemModal';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  menus: any;
  menuID: string;
}

export const SellBrowseModal = ({ isVisible, setIsVisible, menus, menuID }: Props) => {
  // console.log('🚀 ~ SellBrowseModal ~ menus:', menus);
  const [searchText, setSearchText] = useState('');
  console.log('🚀 ~ SellBrowseModal ~ searchText:', searchText);
  const [selectItemModal, setSelectItemModal] = useState(false);
  const SPACING = 20;
  const ItemWidth = sW / 2 - SPACING * 1.5;

  const filteredMenus = menus?.filter((item: any) =>
    item?.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = useCallback(
    ({ item: e }: any) => (
      <TouchableOpacity
        style={{
          width: ItemWidth,
        }}
        className="rounded-[15px] border-2 border-[#0000001a]">
        <Image
          source={{ uri: getImageLink(e?.photos[0]?.mediaId) }}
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
          <View>
            <Text className="text-black font-[200] text-[10px]">{e?.name}</Text>
            <Text style={{ color: '#000', fontWeight: 'bold', marginTop: SPACING / 2 }}>
              {e?.price}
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
              placeholder="Search Coffee"
              customInputClass="text-black py-2"
            />
          </View>
          {!filteredMenus?.length ? (
            <View className="items-center">
              <Text className="text-black">No menus found.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredMenus}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              keyExtractor={(_, index) => index.toLocaleString()}
              renderItem={renderItem}
              //   onEndReached={() => hasNextPage && fetchNextPage()}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130, gap: SPACING / 2 }}
              columnWrapperStyle={{ gap: SPACING / 2 }} // Add this line
              //   ListFooterComponent={() =>
              //     isFetchingNextPage ? (
              //       <ActivityIndicator size="small" color="black" style={{ marginVertical: 16 }} />
              //     ) : null
              //   }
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
