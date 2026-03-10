import type { ApiEnvelope } from './ApiTypes';

export type OrderItem = {
  itemId: string;
  name?: string;
  quantity: number;
  price?: number;
  photo?: string;
  shopId?: string;
  _id: string;
};

export type OrderMerchant =
  | string
  | {
      _id?: string;
      userName?: string;
      businessName?: string;
      name?: string;
    };

export type Order = {
  _id: string;
  merchant: OrderMerchant;
  user: string;
  orderType: string;
  paymentMethod: string;
  deliveredTo: string;
  deliveryAddress: string | null;
  commission: number;
  type: string;
  amount: number;
  amountAfterDiscount: number;
  status: string;
  currencyUnit: string;
  orderStatus: string;
  items: OrderItem[];
  orderNumber: string | number;
  totalOrderCount: number;
  trackingNumber: string | null;
  createdAt: string;
  updatedAt: string;
  liveSeller?: string | null;
  cartpoShop?: string;
  __v?: number;
};

export type OrdersResponse = {
  statusCode: number;
  message: string;
  data: Order[];
};

export type FriendOrderRequest = {
  _id: string;
  sender: { userName: string; photo: string | null };
  variants: any;
};

export type FriendOrdersResponse = {
  statusCode: number;
  message: string;
  data: {
    friendOrderRequests: {
      friendsOrders: FriendOrderRequest[];
      pagination: {
        totalItems: number;
        perPage: number;
        currentPage: number;
        totalPages: number;
        pagingCounter: number;
        hasPrevPage: boolean;
        hasNextPage: boolean;
        prevPage: number | null;
        nextPage: number | null;
      };
    };
  };
};
