import { api } from '../client/api';
import type { SellerProductsResponse } from '../../types/ProductTypes';

export const restaurantsApi = {
  getNearbyRestaurants: async ({
    longitude,
    latitude,
  }: {
    longitude: number;
    latitude: number;
  }): Promise<any> => {
    const response = await api.post('/cartpo/restaurant/nearby', {
      location: {
        type: 'Point',
        coordinates: [longitude ?? 0, latitude ?? 0],
      },
    });
    return response.data;
  },
  getRestaurantMenu: async (sellerId: string): Promise<any> => {
    const response = await api.get<SellerProductsResponse>(`/products/all-products-from-seller/${sellerId}`);
    return response.data;
  },
  bookmarkRestaurant: async (restaurantId: string): Promise<any> => {
    const response = await api.post(`/user/shop/bookmark/${restaurantId}`);
    return response.data;
  },
  likeRestaurant: async (restaurantId: string): Promise<any> => {
    const response = await api.put(`/cartpo/shop/like/${restaurantId}`);
    return response.data;
  },
  checkRestaurantVisitStatus: async (restaurantId: string): Promise<any> => {
    const response = await api.get('/cartpo/already-visit', {
      params: { restaurantId },
    });
    return response.data;
  },
  getRestaurantDetail: async (shopId: string): Promise<any> => {
    const response = await api.get(`/cartpo/shop/${shopId}`);
    return response.data;
  },
};
