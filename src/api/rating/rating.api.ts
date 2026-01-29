import { api } from '../client/api';

export const ratingApi = {
  createRating: async (payload: any): Promise<any> => {
    const response = await api.post('/rating/', payload);
    return response.data;
  },
  getRestaurantRatings: async ({
    restaurantId,
    category,
  }: {
    restaurantId: string;
    category: string;
  }): Promise<any> => {
    const response = await api.get(`/rating/cartpo-shop/${restaurantId}`, {
      params: { category },
    });
    return response.data;
  },
};

