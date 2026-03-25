import socketService from '../../../../services/client/Socket';
import { socketEvent, SOCKET_EVENTS } from '../../../../services/socket/events';
import {
  buildAcceptInvitePayload,
  buildChannelPayload,
  buildCommentPayload,
  buildGetStreamViewersPayload,
  buildJoinStreamPayload,
  buildLikePayload,
  buildRemoveCohostPayload,
  buildRequestCohostPayload,
  buildSendApplePayload,
} from '../../../../services/socket/live';

type EventHandler = (...args: any[]) => void;

type SocketListener = {
  event: string;
  handler: EventHandler;
  once?: boolean;
};

export const liveSocketGateway = {
  emitJoinStream(channelName?: string | null, userId?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.JOIN_STREAM,
      buildJoinStreamPayload(channelName ?? undefined, userId ?? undefined)
    );
  },

  emitLeaveStream(channelName?: string | null, userId?: string | null) {
    socketService.emit(SOCKET_EVENTS.LEAVE_STREAM, {
      channel: channelName,
      channelName,
      userId,
    });
  },

  emitEndStream(channelName?: string | null, userId?: string | null) {
    socketService.emit(SOCKET_EVENTS.LEAVE_STREAM, {
      channel: channelName,
      channelName,
      userId,
    });
  },

  emitGetActivities(channelName?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.GET_ACTIVITIES,
      buildChannelPayload(channelName ?? undefined)
    );
  },

  emitGetViewersCount(channelName?: string | null) {
    socketService.emit(SOCKET_EVENTS.GET_VIEWERS_COUNT, {
      channel: channelName,
      channelName,
    });
  },

  emitSendComment(userId?: string | null, channelName?: string | null, text?: string) {
    socketService.emit(
      SOCKET_EVENTS.SEND_COMMENT,
      buildCommentPayload(userId ?? undefined, channelName ?? undefined, text)
    );
  },

  emitLike(userId?: string | null, channelName?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.LIKE_STREAM,
      buildLikePayload(userId ?? undefined, channelName ?? undefined)
    );
  },

  emitRequestCohost(channelName?: string | null, userId?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.REQUEST_FOR_COHOST,
      buildRequestCohostPayload(channelName ?? undefined, userId ?? undefined)
    );
  },

  emitInviteCohost(
    channelName?: string | null,
    userId?: string | null,
    receiver?: string | null
  ) {
    socketService.emit(SOCKET_EVENTS.INVITE_COHOST, {
      channelName,
      userId,
      receiver,
    });
  },

  emitAcceptRequest(channelName?: string | null, sender?: string | null, userId?: string | null) {
    socketService.emit(SOCKET_EVENTS.ACCEPT_REQUEST, {
      channelName,
      sender,
      userId,
    });
  },

  emitAcceptInvite(channelName?: string | null, userId?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.ACCEPT_INVITE,
      buildAcceptInvitePayload(channelName ?? undefined, userId ?? undefined)
    );
  },

  emitRemoveCohost(channelName?: string | null, userId?: string | null, coHostId?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.REMOVE_COHOST,
      buildRemoveCohostPayload(channelName ?? undefined, userId ?? undefined, coHostId ?? undefined)
    );
  },

  emitDisplayMenu(channelName?: string | null) {
    socketService.emit(
      SOCKET_EVENTS.DISPLAY_MENU,
      buildChannelPayload(channelName ?? undefined)
    );
  },

  emitHighlightMenu(channelName?: string | null, menuId?: string | null) {
    socketService.emit(SOCKET_EVENTS.HIGHLIGHT_MENU, {
      channel: channelName,
      menuId,
    });
  },

  emitRemoveMenu(channelName?: string | null, menuId?: string | null) {
    socketService.emit(SOCKET_EVENTS.REMOVE_MENU, {
      channel: channelName,
      menuId,
      page: 1,
      limit: 10,
    });
  },

  emitGetPendingRequests(channelName?: string | null, userId?: string | null) {
    socketService.emit(SOCKET_EVENTS.GET_PENDING_REQUESTS, {
      channelName,
      userId,
    });
  },

  emitGetStreamViewers(channelName?: string | null, userId?: string | null, search?: string) {
    socketService.emit(
      SOCKET_EVENTS.GET_STREAM_VIEWERS,
      buildGetStreamViewersPayload(channelName ?? undefined, userId ?? undefined, search)
    );
  },

  emitAddMenu(channelName?: string | null, menuIds?: string[]) {
    socketService.emit(SOCKET_EVENTS.ADD_MENU, {
      channel: channelName,
      menuId: Array.isArray(menuIds) ? menuIds : [],
    });
  },

  emitEmoji(userId?: string | null, channelName?: string | null, emoji?: string) {
    socketService.emit(SOCKET_EVENTS.EMOJI_STREAM, {
      userId,
      channel: channelName,
      emoji,
    });
  },

  emitCowriesStream(channelName: string, hostId: string, gift: string) {
    socketService.emit(SOCKET_EVENTS.COWRIES_STREAM, { channel: channelName, hostId, gift });
  },

  emitSendApple(channelName?: string | null) {
    socketService.emit(SOCKET_EVENTS.SEND_APPLE, buildSendApplePayload(channelName ?? undefined));
  },

  emitPlaceOrder(payload: Record<string, any>) {
    socketService.emit(SOCKET_EVENTS.PLACE_ORDER, payload);
  },

  onEmojiStreamForChannel(channelName: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.emojiStreamForChannel(channelName), handler);
  },

  onCowriesStreamForChannel(channelName: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.cowriesStreamForChannel(channelName), handler);
  },

  onSendAppleForChannel(channelName: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.sendAppleForChannel(channelName), handler);
  },

  onPlaceOrderForChannel(channelName: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.placeOrderForChannel(channelName), handler);
  },

  onGetPendingRequests(handler: EventHandler) {
    return socketService.on(SOCKET_EVENTS.GET_PENDING_REQUESTS, handler);
  },

  onGetStreamViewers(handler: EventHandler) {
    return socketService.on(SOCKET_EVENTS.GET_STREAM_VIEWERS, handler);
  },

  onInviteCohost(handler: EventHandler) {
    return socketService.on(SOCKET_EVENTS.INVITE_COHOST, handler);
  },

  onUpdateOrderStatusForUser(userId: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.updateOrderStatusForUser(userId), handler);
  },

  onCancelOrderForUser(userId: string | null | undefined, handler: EventHandler) {
    return socketService.on(socketEvent.cancelOrderForUser(userId), handler);
  },

  on(event: string, handler: EventHandler) {
    return socketService.on(event, handler);
  },

  subscribeMany(listeners: SocketListener[]) {
    return socketService.subscribeMany(listeners);
  },
};

export type LiveSocketGateway = typeof liveSocketGateway;
