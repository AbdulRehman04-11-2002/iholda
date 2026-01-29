import { api } from '../client/api';

export const productsApi = {
  getProducts: async ({
    page = 1,
    limit = 10,
    search,
  }: {
    page?: number;
    limit?: number;
    search?: string;
  }) => {
    const response = await api.get('/products/', {
      params: {
        page,
        limit,
        ...(search ? { search } : null),
      },
    });
    return response.data;
  },

  getProductDetail: async (productId: string) => {
    const response = await api.get(`/products/${productId}`);
    const payload = response.data;
    const data = payload?.data ?? payload;

    return {
      product: data?.product ?? payload?.data?.product ?? payload?.product ?? null,
      variants: data?.variants ?? payload?.data?.variants ?? payload?.variants ?? [],
      wishlist: data?.wishlist ?? payload?.data?.wishlist ?? payload?.wishlist ?? [],
      join2save: data?.join2save ?? payload?.data?.join2save ?? payload?.join2save,
      message: payload?.msg ?? payload?.message,
    };
  },
};
