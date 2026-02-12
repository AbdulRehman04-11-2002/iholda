import socketService from '../../../../services/client/Socket';
import { SOCKET_EVENTS } from '../../../../services/socket/events';
import {
  buildAcceptInvitePayload,
  buildChannelPayload,
  buildCommentPayload,
  buildJoinStreamPayload,
  buildLikePayload,
  buildRemoveCohostPayload,
  buildRequestCohostPayload,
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
    socketService.emit(SOCKET_EVENTS.END_STREAM, {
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

  emitEmoji(userId?: string | null, channelName?: string | null, emoji?: string) {
    socketService.emit(SOCKET_EVENTS.EMOJI_STREAM, {
      userId,
      channel: channelName,
      emoji,
    });
  },

  on(event: string, handler: EventHandler) {
    return socketService.on(event, handler);
  },

  subscribeMany(listeners: SocketListener[]) {
    return socketService.subscribeMany(listeners);
  },
};

export type LiveSocketGateway = typeof liveSocketGateway;
