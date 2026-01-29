import { api } from '../client/api';

export const goLiveApi = {
  createGoLive: async (payload: {
    text?: string;
    visibility?: string;
    media?: any;
    streamType?: any;
    linkedShop?: any;
    menu?: any;
  }) => {
    const response = await api.post('/goLive/create', payload);
    return response.data;
  },
  agoraToken: async ({
    channelName,
    role,
    userId,
  }: {
    channelName: string;
    role: string;
    userId?: string;
  }) => {
    const response = await api.post('/goLive/get-agora-token', { channelName, role, userId });
    return response.data;
  },
  getLiveStream: async () => {
    const response = await api.get('/goLive/get-live-streams');
    return response.data;
  },
  requestForCohost: async ({ channelName }: { channelName: string }) => {
    const response = await api.post('/goLive/request-for-cohost', { channelName });
    return response.data;
  },
  leaveStream: async ({ channelName }: { channelName: string }) => {
    const response = await api.post('/goLive/leave-stream', { channelName });
    return response.data;
  },
  getPendingRequest: async ({ channelName }: { channelName: string }) => {
    const response = await api.get('/goLive/get-pending-requests', { params: { channelName } });
    return response.data;
  },
  shareLive: async ({ channelName, receiver }: { channelName: string; receiver: string }) => {
    const response = await api.post('/goLive/share-live-stream', { channelName, receiver });
    return response.data;
  },
  invitCoHost: async ({ channelName, receiver }: { channelName: string; receiver: string }) => {
    const response = await api.post('/goLive/invite-cohost', { channelName, receiver });
    return response.data;
  },
  acceptRequest: async ({ channelName, sender }: { channelName: string; sender: string }) => {
    const response = await api.post('/goLive/accept-request', { channelName, sender });
    return response.data;
  },
  rejectRequest: async ({ channelName, sender }: { channelName: string; sender: string }) => {
    const response = await api.post('/goLive/reject-request', { channelName, sender });
    return response.data;
  },
  removeCoHost: async ({ channelName, cohostId }: { channelName: string; cohostId: any }) => {
    const response = await api.post('/goLive/remove-cohost', { channelName, cohostId });
    return response.data;
  },
};

