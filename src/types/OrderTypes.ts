import type { ApiEnvelope } from './ApiTypes';

export type OrderItem = {
  itemId: string;
  name: string;
  quantity: number;
  photo?: string;
  shopId?: string;
  _id: string;
};

export type Order = {
  _id: string;
  merchant: string;
  user: string;
  orderType: string;
  paymentMethod: string;
  deliveredTo: string;
  deliveryAddress: string;
  commission: number;
  type: string;
  amount: number;
  amountAfterDiscount: number;
  status: string;
  currencyUnit: string;
  orderStatus: string;
  items: OrderItem[];
  orderNumber: number;
  totalOrderCount: number;
  trackingNumber: string | null;
  createdAt: string;
  updatedAt: string;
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
