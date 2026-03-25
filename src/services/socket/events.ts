export const SOCKET_EVENTS = {
  CREATE_STREAM: 'create-stream',
  JOIN_STREAM: 'join-stream',
  LEAVE_STREAM: 'leave-stream',
  LIKE_STREAM: 'like-stream',
  GET_ACTIVITIES: 'get-activities',
  SEND_COMMENT: 'send-comment',
  REQUEST_FOR_COHOST: 'request-for-cohost',
  INVITE_COHOST: 'invite-cohost',
  INVITE_FOR_COHOST: 'invite-for-cohost',
  ACCEPT_REQUEST: 'accept-request',
  GET_PENDING_REQUESTS: 'get-pending-requests',
  DISPLAY_MENU: 'display-menu',
  REMOVE_MENU: 'remove-menu',
  ADD_MENU: 'add-menu',
  HIGHLIGHT_MENU: 'highlight-menu',
  UPDATE_ORDER_STATUS: 'update-order-status',
  CANCEL_ORDER: 'cancel-order',
  COWRIES_STREAM: 'cowries-stream',
  GENERATE_STREAM_TOKEN: 'generate-streamToken',
  GET_LIVE_STREAMS: 'get-live-streams',
  GET_NOTIFICATIONS_COUNT: 'getNotificationsCount',
  REEL_CHATS: 'reel-chats',
  NEW_REEL: 'new-reel',
  NEW_COMMENT: 'newComment',
  PLACE_ORDER: 'place-order',
  GET_LIVE_SALES: 'get-live-sales',
  ACCEPT_LINK_BUSINESS: 'accept-link-business',
  REJECT_LINK_BUSINESS: 'reject-link-business',
  EMOJI_STREAM: 'emoji-stream',
  GET_STREAM_VIEWERS: 'get-stream-viewers',
  GET_VIEWERS_COUNT: 'get-viewer-count',
  ACCEPT_INVITE: 'accept-invite',
  REMOVE_COHOST: 'remove-cohost',
  SEND_APPLE: 'send-apple',
} as const;

export type SocketEventName = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

const withDashSuffix = (event: string, suffix?: string | null) =>
  suffix ? `${event}-${suffix}` : event;

const withSlashSuffix = (event: string, suffix?: string | null) =>
  suffix ? `${event}/${suffix}` : event;

export const socketEvent = {
  inviteForCohost: () => withDashSuffix(SOCKET_EVENTS.INVITE_COHOST),
  leaveStreamForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.LEAVE_STREAM, channelName),
  likeStreamForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.LIKE_STREAM, channelName),
  requestForCohost: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.REQUEST_FOR_COHOST, userId),
  removeMenuForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.REMOVE_MENU, channelName),
  addMenuForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.ADD_MENU, channelName),
  highlightMenuForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.HIGHLIGHT_MENU, channelName),
  updateOrderStatusForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.UPDATE_ORDER_STATUS, userId),
  cancelOrderForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.CANCEL_ORDER, userId),
  notificationsCountForUser: (userId?: string | null) =>
    withSlashSuffix(SOCKET_EVENTS.GET_NOTIFICATIONS_COUNT, userId),
  reelChatsForUser: (userId?: string | null) => withSlashSuffix(SOCKET_EVENTS.REEL_CHATS, userId),
  newReelForThread: (threadId?: string | null) => withSlashSuffix(SOCKET_EVENTS.NEW_REEL, threadId),
  newCommentForPost: (postId?: string | null) => withSlashSuffix(SOCKET_EVENTS.NEW_COMMENT, postId),
  placeOrderForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.PLACE_ORDER, channelName),
  getLiveSalesForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.GET_LIVE_SALES, userId),
  acceptLinkBusinessForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.ACCEPT_LINK_BUSINESS, userId),
  rejectLinkBusinessForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.REJECT_LINK_BUSINESS, userId),
  emojiStreamForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.EMOJI_STREAM, channelName),
  streamTokenForUser: (userId?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.GENERATE_STREAM_TOKEN, userId),
  cowriesStreamForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.COWRIES_STREAM, channelName),
  sendAppleForChannel: (channelName?: string | null) =>
    withDashSuffix(SOCKET_EVENTS.SEND_APPLE, channelName),
};
