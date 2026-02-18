import React from 'react';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';

import type { RootState } from '../store/store';
import Bag from '../../assets/svg/Bag.svg';
import YellowBag from '../../assets/svg/YellowBag.svg';
import ShoppingBag from '../../assets/svg/ShoppingBag.svg';

type Props = {
  count?: number | string | null;
  size?: number;
  maxCount?: number;
  textColor?: string;
  textOffsetY?: number;
  testID?: string;
};

const normalizeCount = (value: Props['count']) => {
  const numeric = typeof value === 'string' ? Number(value) : value ?? 0;
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.trunc(numeric));
};

const CartBagIcon = ({
  count,
  size = 40,
  maxCount = 99,
  textColor = 'white',
  textOffsetY = 3,
  testID,
}: Props) => {
  const storeCount = useSelector((state: RootState) => state.shoppingSlice.totalQuantity);
  const safeCount = normalizeCount(count ?? storeCount);
  const showCount = safeCount > 0;
  const label = safeCount > maxCount ? `${maxCount}+` : `${safeCount}`;

  return (
    <View testID={testID} style={{ width: size, height: size }}>
      {textColor === '#FFE600' ? (
        <YellowBag width={size} height={size} />
      ) : textColor === 'green' ? (
        <ShoppingBag width={size} height={size} />
      ) : (
        <Bag width={size} height={size} />
      )}
      {showCount ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ translateY: textOffsetY }],
          }}
        >
          <Text key={label} style={{ color: textColor, fontSize: 12, fontWeight: '700' }}>
            {label}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default CartBagIcon;
