import React from 'react';
import { View, Text, Image, TouchableOpacity, Pressable } from 'react-native';
import { getImageLink } from '../../moments/helpers/imageHelpers';
import Antdesign from 'react-native-vector-icons/AntDesign';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/shopping/shoppingslice';
import { toast } from 'sonner-native';
import { useNavigation } from '@react-navigation/native';
import MoneyText from '../../../components/price/MoneyText';
import { formatMeasurementLabel } from '../../../utils/productMeasurement';

interface OwnProps {
  item: any;
  shopId?: string;
}
const MenuItem = ({ item, shopId }: OwnProps) => {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();

  const addItem = (productItem: any) => {
    if (!productItem?._id) {
      toast.error('Unable to add item to cart');
      return;
    }

    const primaryVariant = productItem?.variants?.[0];
    const stock = primaryVariant?.stock ?? productItem?.stock;
    if (typeof stock === 'number' && stock <= 0) {
      toast.error('Out of stock', { description: 'This item is currently unavailable' });
      return;
    }

    const price = Number(primaryVariant?.price ?? productItem?.price ?? 0);

    dispatch(
      addToCart({
        product: {
          _id: productItem._id,
          name: productItem?.name ?? 'Product',
          image:
            (Array.isArray(primaryVariant?.image)
              ? primaryVariant?.image?.[0]
              : primaryVariant?.image) ??
            productItem?.photos?.[0]?.mediaId ??
            productItem?.image ??
            '',
          shop: productItem?.shop ?? shopId,
          shopId: productItem?.shop ?? productItem?.shopId ?? shopId,
        },
        variant: {
          _id: primaryVariant?._id ?? `${productItem._id}-default`,
          price,
          size: formatMeasurementLabel(primaryVariant?.size, productItem?.measurementTypeUnit),
          color: primaryVariant?.color ?? '',
          stock,
          image: primaryVariant?.image,
        },
        quantity: 1,
      })
    );
    toast.success('Item added to cart');
  };

  const stringTransform = (str?: string) => {
    const source = String(str ?? '');
    let validStr = source.slice(0, 20);
    if (source.length > 20) {
      validStr += '...';
    }
    return validStr;
  };
  const imageUri =
    item?.variants?.[0]?.image?.[0] ||
    (item?.photos?.[0]?.mediaId ? getImageLink(item.photos[0].mediaId) : undefined) ||
    'https://i.ibb.co/TRtHRG3/Untitled.png';
  const price = item?.variants?.[0]?.price ?? item?.price ?? 0;
  const openProductDetails = (productItem: any) => {
    if (!productItem?._id) {
      toast.error('Unable to open product details');
      return;
    }
    navigation.navigate('ProductDetailScreen', {
      item: productItem,
      itemId: productItem._id,
    });
  };

  return (
    <View
      style={{
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
        marginBottom: 20,
        elevation: 2,
        width: '48%',
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => openProductDetails(item)}
        style={{ width: '100%' }}
        className="overflow-hidden rounded-[11px] bg-white p-[3.55px]"
      >
        <Image
          style={{ height: 158, width: '100%', borderTopRightRadius: 11, borderTopLeftRadius: 11 }}
          resizeMode="cover"
          source={{ uri: imageUri }}
        />
        <View className="pt-[11.18px] px-[9.3px] pb-[18.41px]">
          <View className="py-[6.7px] flex-row justify-between items-center">
            <View className="gap-[6.48px] flex-1 min-w-0 pr-2">
              <Text numberOfLines={1} className="text-[12px] text-[#818181]">
                {stringTransform(item?.name)}
              </Text>
              <MoneyText
                amount={Number(price)}
                sourceCurrency="USD"
                numberOfLines={1}
                minimumFontScale={0.72}
                className="text-[12px] font-bold text-[#222222]"
              />
            </View>
            <Pressable
              className="shrink-0"
              onPress={event => {
                event.stopPropagation();
                addItem(item);
              }}
            >
              <Antdesign name="pluscircle" color={'#222222'} size={33} />
            </Pressable>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default MenuItem;
