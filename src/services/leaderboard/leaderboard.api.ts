import { api } from '../client/api';

export const leaderboardApi = {
  getCommunityPointsRank: async () => {
    const response = await api.get('/wallets/get-by/', {
      params: { 'community-points': 'highest', period: 'month' },
    });
    return response.data;
  },

  getMetLeaderboard: async () => {
    const response = await api.get('/met/user/leaderboard', { params: { page: 1 } });
    return response.data;
  },

  getMetPairLeaderboard: async () => {
    const response = await api.get('/met/pair/leaderboard', { params: { page: 1 } });
    return response.data;
  },
};
