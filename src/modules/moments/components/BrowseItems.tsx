import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View, Image, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import Input from '../../../components/Input';
import CartBagIcon from '../../../components/CartBagIcon';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { useDispatch, useSelector } from 'react-redux';
import { addToLiveCart } from '../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import { sW } from '../../../utils/helpers';
import { getImageLink } from '../helpers/imageHelpers';
import type { RootState } from '../../../store/store';
import MoneyText from '../../../components/price/MoneyText';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  channelName?: string | null;
  liveSellerId?: string | null;
  liveMenus?: any[];
}

const DEFAULT_IMAGE = 'https://picsum.photos/200';

const getProductId = (item: any) => String(item?._id ?? item?.id ?? '');

const getFirstVariant = (item: any) => {
  if (!Array.isArray(item?.variants) || !item.variants.length) return null;
  const firstVariant = item.variants[0];
  return Array.isArray(firstVariant) ? firstVariant[0] ?? null : firstVariant;
};

const getProductImage = (item: any) => {
  const variant = getFirstVariant(item);
  const variantImage = Array.isArray(variant?.image) ? variant.image[0] : variant?.image;
  return (
    variantImage ??
    item?.image ??
    (item?.photos?.[0]?.mediaId ? getImageLink(item.photos[0].mediaId) : undefined) ??
    DEFAULT_IMAGE
  );
};

export const BrowseItems = ({
  isVisible,
  setIsVisible,
  channelName,
  liveSellerId,
  liveMenus = [],
}: Props) => {
  const navigation = useNavigation<any>();
  const liveCartCount = useSelector((state: RootState) => state.shoppingSlice.live.totalQuantity);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const SPACING = 20;
  const ItemWidth = sW / 2 - SPACING * 1.5;

  // Debounce implementation
  useEffect(() => {
    const debounceTimeout = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 500); // 500ms delay

    return () => {
      clearTimeout(debounceTimeout);
    };
  }, [searchInput]);

  const activeLiveMenus = useMemo(() => (Array.isArray(liveMenus) ? liveMenus : []), [liveMenus]);

  const visibleProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return activeLiveMenus;

    return activeLiveMenus.filter(item =>
      String(item?.name ?? '')
        .toLowerCase()
        .includes(query)
    );
  }, [activeLiveMenus, searchQuery]);

  // Handle adding to cart
  const handleAddToCart = useCallback(
    (item: any) => {
      if (!channelName || !liveSellerId) {
        toast.error('Live order session is unavailable');
        return;
      }

      const variant = getFirstVariant(item);
      if (variant) {
        if (typeof variant.stock === 'number' && variant.stock <= 0) {
          toast.error('Out of stock', { description: 'This item is currently unavailable' });
          return;
        }

        const productImage = getProductImage(item);

        dispatch(
          addToLiveCart({
            product: {
              _id: item._id,
              name: item.name || 'Product',
              image: productImage,
              shopId: item.shop,
            },
            variant: {
              _id: variant._id,
              price: variant.price,
              size: formatMeasurementLabel(variant.size, item?.measurementTypeUnit),
              color: variant.color,
              stock: variant.stock,
              image: variant.image,
            },
            quantity: 1,
            channelName,
            liveSellerId,
          })
        );

        toast.success('Item added to cart');
      } else {
        toast.error('Cannot add to cart', { description: 'Product variant not available' });
      }
    },
    [channelName, dispatch, liveSellerId]
  );

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchInput('');
    setSearchQuery('');
  }, []);

  const handleOpenCheckout = useCallback(() => {
    setIsVisible(false);
    navigation.navigate('CheckoutScreen', {
      checkoutSource: 'sellLive',
      channelName: channelName ?? null,
      liveSellerId: liveSellerId ?? null,
    });
  }, [channelName, liveSellerId, navigation, setIsVisible]);

  // Render product item
  const renderItem = useCallback(
    ({ item }) => {
      const variant = getFirstVariant(item);
      const imageUri = getProductImage(item);
      const price = variant?.price ?? item?.price ?? '0';

      return (
        <View
          style={{
            width: ItemWidth,
          }}
          className="mb-4"
        >
          <View
            className="bg-white rounded-lg overflow-hidden"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.08,
              shadowRadius: 3,
              elevation: 2,
            }}
          >
            <Image
              source={{ uri: imageUri }}
              style={{ width: '100%', height: ItemWidth + 40 }}
              resizeMode="cover"
            />
            <View className="p-2">
              <Text className="text-xs text-gray-800" numberOfLines={2}>
                {item.name}
              </Text>
              <View className="flex-row justify-between items-center mt-1">
                <View className="flex-1 min-w-0 pr-2">
                  {typeof price === 'number' ? (
                    <MoneyText
                      amount={price}
                      sourceCurrency="USD"
                      numberOfLines={1}
                      minimumFontScale={0.72}
                      className="text-red-500 font-medium text-sm"
                    />
                  ) : (
                    <MoneyText
                      formattedValue={String(price)}
                      numberOfLines={1}
                      minimumFontScale={0.72}
                      className="text-red-500 font-medium text-sm"
                    />
                  )}
                </View>
                <TouchableOpacity
                  className="bg-green-800 rounded-full p-1 shrink-0"
                  onPress={() => handleAddToCart(item)}
                >
                  <Entypo name="plus" size={16} color="#FFD700" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      );
    },
    [ItemWidth, handleAddToCart]
  );

  // Render empty list component
  const renderEmptyList = () => {
    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="text-gray-500 text-lg">No live items found</Text>
        {searchQuery ? (
          <TouchableOpacity
            className="mt-2 px-4 py-2 bg-gray-200 rounded-full"
            onPress={clearSearch}
          >
            <Text>Clear Search</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white p-[20px] w-full rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <View style={{ width: 36, alignItems: 'flex-start' }}>
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <AntDesign name="close" size={20} color="black" />
              </TouchableOpacity>
            </View>
            <Text
              style={{ flex: 1, textAlign: 'center' }}
              className="text-[#000] text-[15px] tracking-[0.2px] font-bold"
            >
              Browse Items
            </Text>
            <TouchableOpacity
              onPress={handleOpenCheckout}
              className="justify-start items-center self-start bg-black/30 p-[2px] rounded-full"
            >
              <CartBagIcon size={40} count={liveCartCount} />
            </TouchableOpacity>
          </View>

          <View className="my-8">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchInput}
              onChangeText={setSearchInput}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search Live Items"
              customInputClass="text-black py-2"
              rightComponent={
                searchInput.length > 0 ? (
                  <TouchableOpacity onPress={clearSearch} style={{ padding: 8 }}>
                    <AntDesign name="close" size={16} color="gray" />
                  </TouchableOpacity>
                ) : null
              }
            />
          </View>

          <FlatList
            data={visibleProducts}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item, index) => getProductId(item) || String(index)}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 130, flexGrow: 1 }}
            columnWrapperStyle={{ gap: SPACING / 2 }}
            ListEmptyComponent={renderEmptyList}
          />
        </View>
      </View>
    </Modal>
  );
};
