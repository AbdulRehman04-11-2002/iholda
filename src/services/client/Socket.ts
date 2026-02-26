import { DefaultEventsMap } from '@socket.io/component-emitter';
import io, { Socket } from 'socket.io-client';

// const SOCKET_URL = 'https://ihold.yameenyousuf.com'; // dev
const SOCKET_URL = 'https://iholda-staging.scalethemod.online'; // staging

type EventHandler = (...args: any[]) => void;

type ListenerRegistration = {
  event: string;
  handler: EventHandler;
  once?: boolean;
  boundHandler?: EventHandler;
};

class WSService {
  socket: Socket<DefaultEventsMap, DefaultEventsMap> | null = null;

  private token: string | null = null;
  private connectPromise: Promise<void> | null = null;
  private pendingEmits: Array<{ event: string; data: any; ack?: (...args: any[]) => void }> = [];
  private listeners: ListenerRegistration[] = [];

  private hasListener(event: string, handler: EventHandler, once?: boolean) {
    return this.listeners.some(
      listener =>
        listener.event === event &&
        listener.handler === handler &&
        Boolean(listener.once) === Boolean(once)
    );
  }

  private createSocket(token: string) {
    return io(SOCKET_URL, {
      autoConnect: false,
      transports: ['websocket'],
      timeout: 10000,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 500,
      reconnectionDelayMax: 2000,
      query: { token },
      auth: { token },
    });
  }

  private attachListener(listener: ListenerRegistration) {
    if (!this.socket) return;

    const withLog: EventHandler = (...args) => {
      console.log(`[socket] on "${listener.event}" data:`, JSON.stringify(args[0]));
      listener.handler(...args);
    };

    if (listener.once) {
      const wrapped: EventHandler = (...args) => {
        withLog(...args);
        this.removeListener(listener.event, listener.handler);
      };
      listener.boundHandler = wrapped;
      this.socket.on(listener.event, wrapped);
      return;
    }

    listener.boundHandler = withLog;
    this.socket.on(listener.event, withLog);
  }

  private attachRegisteredListeners() {
    this.listeners.forEach(listener => this.attachListener(listener));
  }

  private flushPendingEmits() {
    if (!this.socket?.connected) return;
    const pending = this.pendingEmits.splice(0, this.pendingEmits.length);

    pending.forEach(({ event, data, ack }) => {
      try {
        if (ack) {
          this.socket?.emit(event, data, ack);
        } else {
          this.socket?.emit(event, data);
        }
      } catch (error) {
        console.log('socket emit error (flush)', error);
      }
    });
  }

  private teardownSocket() {
    if (!this.socket) return;

    try {
      this.socket.removeAllListeners();
    } catch {}

    try {
      this.socket.disconnect();
    } catch {}

    this.socket = null;
  }

  private bindCoreSocketEvents(socket: Socket<DefaultEventsMap, DefaultEventsMap>) {
    socket.on('connect', () => {
      console.log('=== socket connected ====');
      this.flushPendingEmits();
    });

    socket.on('disconnect', reason => {
      console.log('=== socket disconnected ====', reason);
    });

    socket.on('connect_error', err => {
      console.log('socket connect_error', err?.message || err);
    });

    socket.on('error', err => {
      console.log('socket error', err);
    });
  }

  private waitForConnection(socketInstance: Socket<DefaultEventsMap, DefaultEventsMap>) {
    if (socketInstance.connected) {
      return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        cleanup();
        reject(new Error('Socket connection timeout'));
      }, 12000);

      const cleanup = () => {
        clearTimeout(timeoutId);
        socketInstance.off('connect', onConnect);
        socketInstance.off('connect_error', onError);
      };

      const onConnect = () => {
        cleanup();
        resolve();
      };

      const onError = (error: unknown) => {
        cleanup();
        reject(error);
      };

      socketInstance.once('connect', onConnect);
      socketInstance.once('connect_error', onError);

      try {
        socketInstance.connect();
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }

  initializeSocket = async (token: string) => {
    if (!token) return;

    try {
      if (this.socket && this.token === token) {
        if (this.socket.connected) return;
        if (this.connectPromise) return this.connectPromise;

        this.connectPromise = this.waitForConnection(this.socket).finally(() => {
          this.connectPromise = null;
        });

        return this.connectPromise;
      }

      this.token = token;
      this.teardownSocket();

      this.socket = this.createSocket(token);
      this.bindCoreSocketEvents(this.socket);
      this.attachRegisteredListeners();

      this.connectPromise = this.waitForConnection(this.socket).finally(() => {
        this.connectPromise = null;
      });

      return this.connectPromise;
    } catch (error) {
      console.log('socket is not initialized', error);
    }
  };

  emit(event: string, data: any = {}, ack?: (...args: any[]) => void) {
    try {
      if (!event) return;

      if (!this.socket) {
        this.pendingEmits.push({ event, data, ack });
        if (this.pendingEmits.length > 100) this.pendingEmits.shift();
        return;
      }

      if (!this.socket.connected) {
        this.pendingEmits.push({ event, data, ack });
        if (this.pendingEmits.length > 100) this.pendingEmits.shift();

        try {
          this.socket.connect();
        } catch {}

        return;
      }

      console.log(`[socket] emit "${event}" data:`, JSON.stringify(data));

      if (ack) {
        this.socket.emit(event, data, ack);
      } else {
        this.socket.emit(event, data);
      }
    } catch (error) {
      console.log(error, 'sockError');
    }
  }

  on(event: string, cb: EventHandler) {
    if (!event || typeof cb !== 'function') return () => {};

    if (!this.hasListener(event, cb, false)) {
      const listener: ListenerRegistration = {
        event,
        handler: cb,
        once: false,
      };

      this.listeners.push(listener);
      this.attachListener(listener);
    }

    return () => this.removeListener(event, cb);
  }

  once(event: string, cb: EventHandler) {
    if (!event || typeof cb !== 'function') return () => {};

    if (!this.hasListener(event, cb, true)) {
      const listener: ListenerRegistration = {
        event,
        handler: cb,
        once: true,
      };

      this.listeners.push(listener);
      this.attachListener(listener);
    }

    return () => this.removeListener(event, cb);
  }

  subscribeMany(listeners: Array<{ event: string; handler: EventHandler; once?: boolean }>) {
    const unsubscribers = listeners.map(({ event, handler, once }) =>
      once ? this.once(event, handler) : this.on(event, handler)
    );

    return () => {
      unsubscribers.forEach(unsubscribe => {
        try {
          unsubscribe();
        } catch {}
      });
    };
  }

  removeListener(listenerName: string, listener: EventHandler) {
    const matching = this.listeners.filter(
      item => item.event === listenerName && item.handler === listener
    );
    this.listeners = this.listeners.filter(
      item => !(item.event === listenerName && item.handler === listener)
    );

    matching.forEach(item => {
      const bound = item.boundHandler ?? listener;
      this.socket?.off(listenerName, bound);
    });
  }

  off(listenerName: string, listener: EventHandler) {
    this.removeListener(listenerName, listener);
  }

  removeAllListener(listenerName?: string) {
    if (listenerName) {
      this.listeners = this.listeners.filter(item => item.event !== listenerName);
      this.socket?.removeAllListeners(listenerName);
      return;
    }

    this.listeners = [];
    this.socket?.removeAllListeners();
  }

  removeAllListeners(listenerName?: string) {
    this.removeAllListener(listenerName);
  }

  disconnect() {
    this.connectPromise = null;
    this.pendingEmits = [];
    this.token = null;
    this.teardownSocket();
  }

  isConnected() {
    return Boolean(this.socket?.connected);
  }
}

const socketService = new WSService();

export default socketService;
