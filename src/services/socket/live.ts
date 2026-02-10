export const LIVE_SOCKET_ACTIONS = {
  CREATE: 'create',
  JOIN: 'join',
  LEAVE: 'leave',
  END: 'end',
  LIKE: 'like',
  COMMENT: 'comment',
  GIFT: 'gift',
} as const;

export type LiveStreamType = 'casual' | 'sell';

export interface BuildCreateStreamPayloadParams {
  text: string;
  mediaId: string;
  userId?: string;
  streamType: LiveStreamType;
  linkedShop?: string;
  menu?: string;
}

export const buildCreateStreamPayload = ({
  text,
  mediaId,
  userId,
  streamType,
  linkedShop,
  menu,
}: BuildCreateStreamPayloadParams) => {
  const payload: Record<string, unknown> = {
    text,
    visibility: 'Public',
    media: [{ mediaType: 'image/jpeg', mediaId }],
    userId,
    streamType,
  };

  if (streamType === 'sell') {
    payload.linkedShop = linkedShop;
    payload.menu = menu;
  }

  return payload;
};

export const getCreateStreamErrorMessage = (response: any) => {
  const statusCode = response?.golive?.statusCode;
  const isFailureCode = statusCode && statusCode !== 200 && statusCode !== 201;

  if (isFailureCode) {
    return response?.golive?.message || 'Failed to start live stream';
  }

  if (!response?.golive?.channelName) {
    return 'Failed to set up live stream';
  }

  return null;
};

export const getCountdownRouteParams = (streamType?: string, menuID?: string | null) => ({
  sellLive: streamType === 'sell',
  menuID: menuID ?? null,
});

export const buildJoinStreamPayload = (channelName?: string, userId?: string) => ({
  channel: channelName,
  userId,
});

export const buildChannelPayload = (channel?: string) => ({
  channel,
});

export const buildCommentPayload = (userId?: string, channel?: string, text?: string) => ({
  userId,
  channel,
  text,
});

export const buildLikePayload = (userId?: string, channel?: string) => ({
  userId,
  channel,
});

export const buildRequestCohostPayload = (channelName?: string, userId?: string) => ({
  channelName,
  userId,
});

export const buildGetStreamViewersPayload = (
  channelName?: string,
  userId?: string,
  search?: string,
) => ({
  channelName,
  userId,
  ...(search ? { search } : {}),
});

export const buildAcceptInvitePayload = (channelName?: string, userId?: string) => ({
  channelName,
  userId,
});

export const buildRemoveCohostPayload = (
  channelName?: string,
  userId?: string,
  coHostId?: string,
) => ({
  channelName,
  userId,
  coHostId,
});
