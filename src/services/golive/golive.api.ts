import { api } from '../client/api';

export const goLiveApi = {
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
  shareLive: async ({ channelName, receiver }: { channelName: string; receiver: string }) => {
    const response = await api.post('/golive/share-live-stream', { channelName, receiver });
    return response.data;
  },
  rejectRequest: async ({ channelName, sender }: { channelName: string; sender: string }) => {
    const response = await api.post('/goLive/reject-request', { channelName, sender });
    return response.data;
  },
};
