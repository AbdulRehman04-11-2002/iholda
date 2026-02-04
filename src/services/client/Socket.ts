import { DefaultEventsMap } from '@socket.io/component-emitter';
import io, { Socket } from 'socket.io-client';

const SOCKET_URL = `https://ihold.yameenyousuf.com`; //dev
// const DEFAULT_BASE = 'https://iholda-staging.scalethemod.online'; //staging

class WSService {
  socket: Socket<DefaultEventsMap, DefaultEventsMap> | null = null;
  private token: string | null = null;
  private pendingEmits: Array<{ event: string; data: any }> = [];
  private connectPromise: Promise<void> | null = null;

  private flushPendingEmits() {
    if (!this.socket?.connected) return;
    const pending = this.pendingEmits.splice(0, this.pendingEmits.length);
    pending.forEach(({ event, data }) => {
      try {
        this.socket?.emit(event, data);
      } catch (error) {
        console.log('socket emit error (flush)', error);
      }
    });
  }

  initializeSocket = async (token: string) => {
    try {
      if (!token) return;

      // Reuse the existing connection when possible.
      if (this.socket && this.socket.connected && this.token === token) {
        return;
      }

      // If we’re already in the middle of connecting with the same token, reuse that promise.
      if (this.connectPromise && this.token === token) {
        return this.connectPromise;
      }

      this.token = token;

      // Tear down any previous socket cleanly (prevents duplicate connections/listeners).
      if (this.socket) {
        try {
          this.socket.removeAllListeners();
        } catch {}
        try {
          this.socket.disconnect();
        } catch {}
        this.socket = null;
      }

      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 500,
        reconnectionDelayMax: 2000,
        // Keep compatibility with servers expecting query-string token.
        query: { token },
        // Also support servers expecting auth token.
        auth: { token },
      });

      this.socket.on('connect', () => {
        console.log('=== socket connected ====');
        this.flushPendingEmits();
      });

      this.socket.on('disconnect', reason => {
        console.log('=== socket disconnected ====', reason);
      });

      this.socket.on('connect_error', err => {
        console.log('socket connect_error', err?.message || err);
      });

      this.socket.on('error', err => {
        console.log('socket error', err);
      });

      this.connectPromise = new Promise<void>((resolve, reject) => {
        if (!this.socket) return resolve();
        if (this.socket.connected) return resolve();
        const onConnect = () => {
          cleanup();
          resolve();
        };
        const onError = (e: any) => {
          cleanup();
          reject(e);
        };
        const cleanup = () => {
          this.socket?.off('connect', onConnect);
          this.socket?.off('connect_error', onError);
        };
        this.socket.once('connect', onConnect);
        this.socket.once('connect_error', onError);
      }).finally(() => {
        this.connectPromise = null;
      });

      return this.connectPromise;
    } catch (error) {
      console.log('socket is not initialized', error);
    }
  };

  emit(event: any, data: any = {}, ack?: (...args: any[]) => void) {
    try {
      if (!this.socket) {
        // Buffer emits until socket is initialized/connected.
        if (typeof event === 'string') {
          this.pendingEmits.push({ event, data });
          if (this.pendingEmits.length > 50) this.pendingEmits.shift();
        }
        return;
      }

      if (!this.socket.connected) {
        if (typeof event === 'string') {
          this.pendingEmits.push({ event, data });
          if (this.pendingEmits.length > 50) this.pendingEmits.shift();
        }
        // Attempt to connect (no-op if already connecting).
        try {
          this.socket.connect();
        } catch {}
        return;
      }

      if (ack) this.socket.emit(event, data, ack);
      else this.socket.emit(event, data);
    } catch (error) {
      console.log(error, 'sockError');
    }
  }

  on(event: any, cb: (data: any) => void) {
    this.socket?.on(event, cb);
  }

  removeListener(listenerName: any, listener: (data: any) => void) {
    this.socket?.off(listenerName, listener);
  }

  removeAllListener(listenerName: any) {
    if (listenerName) {
      this.socket?.removeAllListeners(listenerName);
    } else {
      this.socket?.removeAllListeners();
    }
  }

  disconnect() {
    this.socket?.disconnect();
  }
}

const socketService = new WSService();

export default socketService;
