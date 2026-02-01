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

  getJoin2SaveForVariant: async (variantId: string) => {
    const response = await api.get('/join-to-save', { params: { productVariant: variantId } });
    const payload = response.data;

    return {
      status: payload?.status ?? payload?.success ?? payload?.statusCode === 200,
      message: payload?.msg ?? payload?.message,
      data: {
        joinToSave: payload?.data?.joinToSave ?? payload?.data?.join2Save ?? [],
        pagination: payload?.data?.pagination,
      },
    };
  },

  addToWishList: async (productId: string) => {
    const response = await api.post('/wishlist', { product: productId });
    const payload = response.data;

    return {
      status: payload?.status ?? payload?.success ?? payload?.statusCode === 200,
      message: payload?.msg ?? payload?.message,
      wishlistItem: payload?.data ?? payload?.wishlistItem ?? null,
    };
  },

  removeFromWishList: async (wishlistItemId: string) => {
    const response = await api.put(`/wishlist/remove-wish/${wishlistItemId}`);
    const payload = response.data;

    return {
      status: payload?.status ?? payload?.success ?? payload?.statusCode === 200,
      message: payload?.msg ?? payload?.message,
    };
  },

  getWishlist: async ({ page = 1, limit = 10 }: { page?: number; limit?: number }) => {
    const response = await api.get('/wishlist', { params: { page, limit } });
    return response.data;
  },

  joinToSaveGroup: async (joinToSaveId: string, shopId: string) => {
    const response = await api.post('/join-to-save/join', { joinToSaveId, shop: shopId });
    return response.data;
  },

  createJoin2Save: async (productId: string, shopId: string) => {
    const response = await api.post('/join-to-save/', { shop: shopId, product: productId });
    return response.data;
  },

  getJoin2SaveDetails: async (joinToSaveId: string) => {
    const response = await api.get(`/join-to-save/get-join-to-save-details/${joinToSaveId}`);
    return response.data;
  },

  leaveJoin2Save: async (joinToSaveId: string) => {
    const response = await api.post(`/join-to-save/leave-joinToSave/${joinToSaveId}`);
    return response.data;
  },
};
