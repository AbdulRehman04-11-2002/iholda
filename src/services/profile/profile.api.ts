import { api } from '../client/api';
import type { UserProfileResponseType } from '../../types/AuthTypes';
import type { WishlistResponse } from '../../types/ProductTypes';
import type { MetsForUsersResponse } from '../../types/MetTypes';

export const profileApi = {
  getUserProfile: async (userId?: string) => {
    const response = await api.get<UserProfileResponseType>('/user', {
      params: userId ? { userId } : undefined,
    });
    return response.data;
  },

  toggleFollowUser: async (userId: string, followed: boolean) => {
    const response = await api.put(followed ? '/social/unfollow-user' : '/social/follow-user', {
      following: userId,
    });
    return response.data;
  },

  toggleBlockUser: async (userId: string) => {
    const response = await api.put(`/user/block/toggle/${userId}`);
    return response.data;
  },

  getFollowers: async (userId?: string) => {
    const response = await api.get('/social/followers-list', { params: userId ? { userId } : undefined });
    return response.data;
  },

  getSuggestions: async () => {
    const response = await api.get('/user/suggestions');
    return response.data;
  },
};

export const metProfileApi = {
  getMets: async (userId?: string) => {
    const response = await api.get('/met/users', { params: userId ? { userId } : undefined });
    return response.data;
  },

  getMetAndFriendRank: async (userId: string) => {
    const response = await api.get('/met/user-rank', { params: { userId } });
    return response.data;
  },

  getMetsForUsers: async (userId: string, userId2: string): Promise<MetsForUsersResponse> => {
    const response = await api.get<MetsForUsersResponse>('/met', { params: { userId, userId2 } });
    return response.data;
  },

  getMetUserList: async (userId: string) => {
    const response = await api.get('/met/users', { params: { userId } });
    return response.data;
  },

  checkAlreadyMetLast7Days: async (userId: string, otherUserId: string) => {
    const response = await api.get('/met/check-met', { params: { user1: userId, user2: otherUserId } });
    return response.data;
  },
};

export const communityApi = {
  getUserActivityStatus: async (userId: string) => {
    const response = await api.get(`/user/activity/${userId}`);
    return response.data;
  },
};

export const treeApi = {
  startFriendTree: async (friendId: string) => {
    const response = await api.post('/tree', { friend: friendId });
    return response.data;
  },

  borrowSeed: async (friendId: string) => {
    const response = await api.post('/tree/borrow-seed', { friend: friendId });
    return response.data;
  },

  plantSeedForMet: async (reqBody: any) => {
    const response = await api.post('/tree/plant-seed-met', reqBody);
    return response.data;
  },

  plantSeedForNoMet: async (reqBody: any) => {
    const response = await api.post('/tree/plant-seed', reqBody);
    return response.data;
  },

  getTrees: async () => {
    const response = await api.get('/tree');
    return response.data;
  },

  getFriendsTreeData: async (friendId: string) => {
    const response = await api.get(`/tree/${friendId}`);
    return response.data;
  },

  getTreeById: async (treeId: string) => {
    const response = await api.get(`/tree/find/${treeId}`);
    return response.data;
  },

  harvestApples: async (treeId: string) => {
    const response = await api.put(`/tree/harvest/${treeId}`);
    return response.data;
  },

  upgradeHarvestCapacity: async (treeId: string) => {
    const response = await api.put(`/tree/capacity/${treeId}`, { tree: treeId });
    return response.data;
  },

  upgradeHarvestSpeed: async (treeId: string) => {
    const response = await api.put(`/tree/speed/${treeId}`, { tree: treeId });
    return response.data;
  },

  collectApples: async (treeId: string) => {
    const response = await api.put(`/tree/collect-apples/${treeId}`);
    return response.data;
  },

  exchangeApples: async (reqBody: any) => {
    const response = await api.put('/tree/apples-exchange', reqBody);
    return response.data;
  },

  acceptOrRejectSeedRequest: async ({
    notificationId,
    requestStatus,
  }: {
    notificationId: string;
    requestStatus: 'accept' | 'reject';
  }) => {
    const response = await api.put(`/tree/seed-request/${notificationId}`, { requestStatus });
    return response.data;
  },
};

export const walletApi = {
  getWalletBalance: async () => {
    const response = await api.get('/plastic/balance/');
    return response.data;
  },

  getTransactions: async () => {
    const response = await api.get('/plastic/transactions');
    return response.data;
  },

  withdrawFromWallet: async ({ amount, phone }: { amount: number; phone: string }) => {
    const response = await api.post('/plastic/withdraw', { amount, phone });
    return response.data;
  },
};

export const verificationApi = {
  getVerificationStatus: async (userId: string) => {
    const response = await api.get(`/user/verification-status/${userId}`);
    return response.data;
  },
};

export const profileContentApi = {
  getUserPosts: async ({ userId, page = 1 }: { userId: string; page?: number }) => {
    const response = await api.get(`/post/user/${userId}`, { params: { page } });
    return response.data;
  },

  getUserMoments: async ({ userId, page = 1 }: { userId: string; page?: number }) => {
    const response = await api.get('/met', { params: { userId, page } });
    return response.data;
  },

  getWishlist: async ({ userId, page = 1 }: { userId?: string; page?: number }) => {
    const response = await api.get<WishlistResponse>('/wishlist/', {
      params: { ...(userId ? { user: userId } : {}), page },
    });
    return response.data;
  },

  getBookmarks: async ({ page = 1 }: { page?: number }) => {
    const response = await api.get('/bookmark/', { params: { entityType: 'post', page } });
    return response.data;
  },

  createPost: async (reqBody: any) => {
    const response = await api.post('/post/', reqBody);
    return response.data;
  },
};
