import { api } from '../client/api';

export const restaurantsApi = {
  getRestaurantMenu: async (sellerId: string): Promise<any> => {
    const response = await api.get(`/products/all-products-from-seller/${sellerId}`);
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
};

