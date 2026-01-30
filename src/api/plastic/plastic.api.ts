import { api } from '../client/api';

export const plasticApi = {
  checkUserIsAgent: async (agentId: string) => {
    const response = await api.get(`/plastic/agent/count/${agentId}`);
    return response.data;
  },

  getUpcomingPlastics: async () => {
    const response = await api.get('/plastic/upcoming');
    return response.data;
  },

  agentScan: async ({ queryId, agentId }: { queryId: string; agentId: string }) => {
    const response = await api.get(`/plastic/scan/${queryId}/${agentId}`);
    return response.data;
  },

  approvePlasticDelivery: async ({
    queryId,
    plasticAgent,
    plastics,
  }: {
    queryId: string;
    plasticAgent: string | number;
    plastics?: any;
  }) => {
    const response = await api.post('/plastic/complete', {
      plasticId: queryId,
      plasticAgent,
      ...(plastics ? { plastics } : null),
    });
    return response.data;
  },

  updatePlasticsSizes: async ({
    plasticId,
    sizes,
  }: {
    plasticId: number;
    sizes: { size: number | string; quantity: number }[];
  }) => {
    const response = await api.patch(`/plastics/${plasticId}/`, { sizes });
    return response.data;
  },
};

