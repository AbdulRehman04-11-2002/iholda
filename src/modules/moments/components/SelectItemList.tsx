import { View, Text, Image, TouchableOpacity } from 'react-native';
import React from 'react';
import { getImageLink } from '../helpers/imageHelpers';
import { useCurrencyDisplay } from '../../../hooks/useCurrencyDisplay';

const SelectItemList = ({ item, handlePress, clickNumber }: any) => {
  const { formatAmount } = useCurrencyDisplay();
  // Default image for cases where photos are missing or invalid
  const defaultImage = 'https://picsum.photos/200';

  // Use 0th variant image (URL string), or photos[0].mediaId, or placeholder
  const photoFirst = item?.variants?.[0]?.image?.[0] ?? item?.photos?.[0];
  const imageUri =
    typeof photoFirst === 'string' && photoFirst.startsWith('http')
      ? photoFirst
      : photoFirst?.mediaId
        ? getImageLink(photoFirst.mediaId)
        : defaultImage;

  const price = Number(item?.price);
  const safePrice = Number.isFinite(price) ? price : 0;

  // Don't use local state for tracking selection - use the clickNumber prop instead
  return (
    <View className="mb-[23.33px] w-[113.29px] bg-gray-50 rounded-[11.33px] p-[2.83px]">
      <Image
        source={{ uri: imageUri }}
        className="w-full rounded-tl-[8px] rounded-tr-[8px] h-[78.45px] items-center"
      />
      <View className="pt-[7.55px] flex-row items-center">
        <View className="flex-1 pr-[5px] gap-[3.78px]">
          <Text numberOfLines={1} className="font-Regular text-[9.44px] text-[#A3A3A3]">
            {item?.name}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            className="font-medium text-[15.1px] text-[#000]">
            {formatAmount(safePrice, 'USD')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => handlePress(item._id, item)}
          // Only disable if already selected (clickNumber exists)
          disabled={!!clickNumber}>
          <View
            className={`h-[22.39px] w-[22.39px] rounded-full border-4 border-black ${
              clickNumber ? 'bg-black justify-center items-center' : ''
            }`}>
            {clickNumber && (
              <Text className="text-white text-[11.75px] font-Regular">
                {clickNumber}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SelectItemList;
