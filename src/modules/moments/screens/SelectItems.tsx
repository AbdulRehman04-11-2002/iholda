import React, { useMemo, useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import CustomHeader from '../../../components/Header/CustomHeader';
import SelectItemList from '../components/SelectItemList';
import { useRestaurantMenuQuery } from '../../../services/restaurants/restaurants.query';
import Screen from '../../../components/Screen';

type Product = any; // keep as any since your API shape is dynamic

const DEFAULT_IMAGE = 'https://picsum.photos/200';
const NUM_COLUMNS = 3;
const H_PADDING = 27; // matches scrollContent paddingHorizontal
const GRID_GAP = 12;

const SelectItems = ({ navigation, route }: any) => {
  const { menuID } = route?.params;

  const { data } = useRestaurantMenuQuery(menuID);

  const [searchText, setSearchText] = useState('');
  // store selected items by id for O(1) toggle + stable rendering
  const [selectedById, setSelectedById] = useState<Record<string, Product>>({});

  const products: Product[] = data?.data?.products || [];

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return products;
    return products.filter((item: any) => item?.name?.toLowerCase?.().includes(q));
  }, [products, searchText]);

  // derived arrays for your existing "Next" payloads
  const selectedItems = useMemo(() => Object.values(selectedById), [selectedById]);
  const selectedIds = useMemo(() => Object.keys(selectedById), [selectedById]);

  // numbering based on current selection order
  const clickNumberById = useMemo(() => {
    const map: Record<string, number> = {};
    selectedIds.forEach((id, idx) => (map[id] = idx + 1));
    return map;
  }, [selectedIds]);

  const normalizePrice = useCallback((item: any) => {
    const variantPrice = Number(item?.variants?.[0]?.price);
    if (Number.isFinite(variantPrice)) {
      return variantPrice;
    }

    const basePrice = Number(item?.price);
    if (Number.isFinite(basePrice)) {
      return basePrice;
    }

    return 0;
  }, []);

  const prepareItem = useCallback((item: any) => {
    return {
      ...item,
      id: item._id,
      price: normalizePrice(item),
      photos: item?.variants?.[0]?.image ?? item?.photos ?? [],
    };
  }, [normalizePrice]);

  const toggleSelect = useCallback(
    (item: any) => {
      const id = item?._id;
      if (!id) return;

      setSelectedById(prev => {
        const next = { ...prev };
        if (next[id]) {
          delete next[id];
        } else {
          next[id] = item;
        }
        return next;
      });
    },
    [setSelectedById]
  );

  const handleRemove = useCallback((itemId: string) => {
    setSelectedById(prev => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, []);

  // ---- GRID TILE SIZING (fixes the "2 items on ends" problem) ----
  const { width: screenW } = useWindowDimensions();
  const contentW = screenW - H_PADDING * 2;
  const tileW = Math.floor((contentW - GRID_GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS);

  const renderGridItem = useCallback(
    ({ item }: { item: any }) => {
      const prepared = prepareItem(item);
      const clickNumber = clickNumberById[item._id];

      return (
        <View style={[styles.gridItem, { width: tileW }]}>
          {/* Wrap entire tile to toggle */}
          <TouchableOpacity activeOpacity={0.85} onPress={() => toggleSelect(item)}>
            <SelectItemList
              handlePress={() => toggleSelect(item)} // keep compatibility if SelectItemList uses it
              clickNumber={clickNumber}
              item={prepared}
            />
          </TouchableOpacity>
        </View>
      );
    },
    [tileW, clickNumberById, prepareItem, toggleSelect]
  );

  return (
    <Screen statusBarStyle="dark-content"><View style={styles.screen}>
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
          <AntDesign name="search1" color="#A6A6AA" size={18} style={styles.searchIcon} />
          <TextInput
            placeholder="Search items..."
            placeholderTextColor="#CBCBD4"
            value={searchText}
            onChangeText={setSearchText}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* Use FlatList grid instead of mapping inside ScrollView */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item: any) => item?._id}
        numColumns={NUM_COLUMNS}
        renderItem={renderGridItem}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={{ columnGap: GRID_GAP }}
        ItemSeparatorComponent={() => <View style={{ height: GRID_GAP }} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text className="text-black">No products found.</Text>
          </View>
        }
      />

      {selectedItems.length > 0 && (
        <View style={styles.selectedItemsContainer}>
          <View className="bg-[#F2F2F2] p-[25px]">
            <FlatList
              data={selectedItems}
              keyExtractor={(item: any) => item?._id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => {
                const num = clickNumberById[item?._id] ?? 0;

                const img =
                  item?.variants?.[0]?.image?.[0] ??
                  (typeof item?.photos?.[0] === 'string'
                    ? item.photos[0]
                    : item?.photos?.[0]?.mediaId);

                const uri = typeof img === 'string' && img.startsWith('http') ? img : DEFAULT_IMAGE;

                return (
                  <View className="mr-[11.33px]">
                    <View className="bg-white w-[44px] rounded-[3.78px] p-[0.94px] overflow-hidden">
                      <TouchableOpacity
                        onPress={() => handleRemove(item?._id)}
                        className="w-[14px] h-[14px] rounded-full absolute z-50 right-[1px] justify-center items-center border border-black"
                      >
                        <View className="w-[5px] bg-[#292D32] h-[2.5px]" />
                      </TouchableOpacity>

                      <Image
                        source={{ uri }}
                        className="items-center rounded-tl-[3.78px] rounded-tr-[3.78px] h-[30.53px]"
                      />

                      <View className="py-[4px] flex-row justify-between items-center">
                        <View className="gap-[1.89px] items-center">
                          <Text className="font-Regular text-[3.78px] text-[#A3A3A3]">
                            {item?.name}
                          </Text>
                          <Text className="font-medium text-[7.55px] text-[#000]">
                            {`00${num}`}
                          </Text>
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
                  foodeItem: selectedItems,
                  menuId: selectedIds,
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
    </View></Screen>
  );
};

export default SelectItems;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: 'white' },
  headerWrap: { paddingHorizontal: 26, paddingVertical: 15.5 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 4,
    position: 'relative',
    width: '100%',
  },
  searchIcon: { position: 'absolute', left: 18, zIndex: 1 },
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

  gridContent: {
    paddingHorizontal: 27,
    paddingBottom: 40,
  },
  gridItem: {
    // width is injected dynamically
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },

  selectedItemsContainer: {
    borderColor: '#ccc',
    backgroundColor: '#000',
  },
});
