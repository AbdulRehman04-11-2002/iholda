import type { Order } from '../types/OrderTypes';

type OrderLike = Partial<Pick<Order, 'orderStatus' | 'orderType'>> | null | undefined;

const normalizeOrderValue = (value?: string | null) => value?.trim().toLowerCase() ?? '';

export const isWishOrder = (order: OrderLike) => normalizeOrderValue(order?.orderType) === 'wish';

export const isGiftOrder = (order: OrderLike) => {
  const normalizedStatus = normalizeOrderValue(order?.orderStatus);
  const normalizedOrderType = normalizeOrderValue(order?.orderType);

  return normalizedStatus === 'gift-order' || normalizedOrderType === 'gift';
};

export const usesGiftOrderDetailsScreen = (order: OrderLike) =>
  isWishOrder(order) || isGiftOrder(order);

export const getOrderDetailsRouteName = (order: OrderLike) =>
  isGiftOrder(order) ? 'GiftOrderDetails' : 'OrderDetails';

export const formatOrderValueLabel = (value?: string | null) => {
  if (!value) return 'N/A';

  return value
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, character => character.toUpperCase());
};
