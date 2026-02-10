import socketService from '../../../../services/client/Socket';
import { SOCKET_EVENTS, socketEvent } from '../../../../services/socket/events';
import {
  buildAcceptRequestPayload,
  buildChannelPayload,
  buildCommentPayload,
  buildCowriesPayload,
  buildHighlightMenuPayload,
  buildJoinStreamPayload,
  buildLeaveStreamPayload,
  buildLikePayload,
  buildMenuMutationPayload,
  buildRequestCohostPayload,
} from '../../../../services/socket/live';

export interface LiveSessionSocketContext {
  channelName?: string;
  userId?: string;
}

export interface LiveSessionSocketHandlers {
  onJoinStream?: (data: any) => void;
  onLeaveStream?: (data: any) => void;
  onEndStream?: (data: any) => void;
  onLike?: (data: any) => void;
  onComment?: (data: any) => void;
  onActivities?: (data: any) => void;
  onCowries?: (data: any) => void;
  onInviteCohost?: (data: any) => void;
  onRequestCohost?: (data: any) => void;
  onAcceptRequest?: (data: any) => void;
  onDisplayMenu?: (data: any) => void;
  onRemoveMenu?: (data: any) => void;
  onAddMenu?: (data: any) => void;
  onHighlightMenu?: (data: any) => void;
  onOrderStatusUpdated?: (data: any) => void;
  onOrderCancelled?: (data: any) => void;
}

export const subscribeSessionEvents = (
  context: LiveSessionSocketContext,
  handlers: LiveSessionSocketHandlers
) => {
  const listeners: Array<{ event: string; handler: (...args: any[]) => void }> = [];

  if (handlers.onJoinStream) {
    listeners.push({ event: SOCKET_EVENTS.JOIN_STREAM, handler: handlers.onJoinStream });
  }

  if (handlers.onLeaveStream) {
    listeners.push({ event: SOCKET_EVENTS.LEAVE_STREAM, handler: handlers.onLeaveStream });
  }

  if (handlers.onEndStream) {
    listeners.push({ event: SOCKET_EVENTS.END_STREAM, handler: handlers.onEndStream });
  }

  if (handlers.onLike) {
    listeners.push({ event: SOCKET_EVENTS.LIKE_STREAM, handler: handlers.onLike });
  }

  if (handlers.onComment) {
    listeners.push({ event: SOCKET_EVENTS.SEND_COMMENT, handler: handlers.onComment });
  }

  if (handlers.onActivities) {
    listeners.push({ event: SOCKET_EVENTS.GET_ACTIVITIES, handler: handlers.onActivities });
  }

  if (handlers.onCowries) {
    listeners.push({ event: SOCKET_EVENTS.COWRIES_STREAM, handler: handlers.onCowries });
  }

  if (handlers.onInviteCohost && context.userId) {
    listeners.push({
      event: socketEvent.inviteForCohost(context.userId),
      handler: handlers.onInviteCohost,
    });
  }

  if (handlers.onRequestCohost) {
    listeners.push({
      event: socketEvent.requestForCohost(context.userId),
      handler: handlers.onRequestCohost,
    });
    listeners.push({
      event: socketEvent.requestForCohost(),
      handler: handlers.onRequestCohost,
    });
  }

  if (handlers.onAcceptRequest) {
    listeners.push({ event: SOCKET_EVENTS.ACCEPT_REQUEST, handler: handlers.onAcceptRequest });
  }

  if (handlers.onDisplayMenu) {
    listeners.push({ event: SOCKET_EVENTS.DISPLAY_MENU, handler: handlers.onDisplayMenu });
  }

  if (handlers.onRemoveMenu && context.channelName) {
    listeners.push({
      event: socketEvent.removeMenuForChannel(context.channelName),
      handler: handlers.onRemoveMenu,
    });
  }

  if (handlers.onAddMenu && context.channelName) {
    listeners.push({
      event: socketEvent.addMenuForChannel(context.channelName),
      handler: handlers.onAddMenu,
    });
  }

  if (handlers.onHighlightMenu && context.channelName) {
    listeners.push({
      event: socketEvent.highlightMenuForChannel(context.channelName),
      handler: handlers.onHighlightMenu,
    });
  }

  if (handlers.onOrderStatusUpdated && context.userId) {
    listeners.push({
      event: socketEvent.updateOrderStatusForUser(context.userId),
      handler: handlers.onOrderStatusUpdated,
    });
  }

  if (handlers.onOrderCancelled && context.userId) {
    listeners.push({
      event: socketEvent.cancelOrderForUser(context.userId),
      handler: handlers.onOrderCancelled,
    });
  }

  return socketService.subscribeMany(listeners);
};

export const emitJoin = ({ channelName, userId }: LiveSessionSocketContext) => {
  socketService.emit(SOCKET_EVENTS.JOIN_STREAM, buildJoinStreamPayload(channelName, userId));
};

export const emitLeave = ({ channelName, userId }: LiveSessionSocketContext) => {
  socketService.emit(SOCKET_EVENTS.LEAVE_STREAM, buildLeaveStreamPayload(channelName, userId));
};

export const emitGetActivities = (channelName?: string) => {
  socketService.emit(SOCKET_EVENTS.GET_ACTIVITIES, buildChannelPayload(channelName));
};

export const emitComment = (channelName?: string, userId?: string, text?: string) => {
  socketService.emit(SOCKET_EVENTS.SEND_COMMENT, buildCommentPayload(userId, channelName, text));
};

export const emitLike = (channelName?: string, userId?: string) => {
  socketService.emit(SOCKET_EVENTS.LIKE_STREAM, buildLikePayload(userId, channelName));
};

export const emitCowries = (
  channelName?: string,
  userId?: string,
  gift?: string,
  hostId?: string
) => {
  socketService.emit(SOCKET_EVENTS.COWRIES_STREAM, buildCowriesPayload(channelName, userId, gift, hostId));
};

export const emitRequestCohost = (channelName?: string, userId?: string) => {
  socketService.emit(
    SOCKET_EVENTS.REQUEST_FOR_COHOST,
    buildRequestCohostPayload(channelName, userId)
  );
};

export const emitAcceptRequest = (channelName?: string, sender?: string, userId?: string) => {
  socketService.emit(
    SOCKET_EVENTS.ACCEPT_REQUEST,
    buildAcceptRequestPayload(channelName, sender, userId)
  );
};

export const emitDisplayMenu = (channelName?: string) => {
  socketService.emit(SOCKET_EVENTS.DISPLAY_MENU, buildChannelPayload(channelName));
};

export const emitRemoveMenu = (channelName?: string, menuId?: string) => {
  socketService.emit(SOCKET_EVENTS.REMOVE_MENU, buildMenuMutationPayload(channelName, menuId));
};

export const emitHighlightMenu = (channelName?: string, menuId?: string) => {
  socketService.emit(SOCKET_EVENTS.HIGHLIGHT_MENU, buildHighlightMenuPayload(channelName, menuId));
};
