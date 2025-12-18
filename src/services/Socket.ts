import { DefaultEventsMap } from '@socket.io/component-emitter';
import io, { Socket } from 'socket.io-client';

import Api from './Api';

console.log(Api.token, 'Token')
const SOCKET_URL = `https://ihold.yameenyousuf.com`;

class WSService {
  socket: Socket<DefaultEventsMap, DefaultEventsMap> | null = null;

  initializeSocket = async (token:string) => {
    try {
      console.log(token,'urlToken')
      this.socket = io(`${SOCKET_URL}?token=${token}`);

      this.socket.on('connect', () => {
        console.log('=== socket connected ====');
      });

      this.socket.on('disconnect', data => {
        console.log('=== socket disconnected ====');
      });

      this.socket.on('error', data => {
        console.log('socekt error', data);
      });
    } catch (error) {
      console.log('scoket is not inialized', error);
    }
  };

  emit(event: any, data: any = {}) {
    try {
      this.socket?.emit(event, data);
      console.log(event, data, 'emitcheck')
    } catch (error) {
      console.log(error, 'sockError')
    }
 
  }

  on(event: any, cb: (data: any) => void) {
    console.log(event, 'onCheck')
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
