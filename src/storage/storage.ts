import { MMKV } from 'react-native-mmkv';

let storageInstance: MMKV | null = null;

const getStorageInstance = (): MMKV => {
  if (!storageInstance) {
    storageInstance = new MMKV();
  }
  return storageInstance;
};

export const initializeStorage = (): void => {
  getStorageInstance();
};

// Export storage as a Proxy to maintain backward compatibility (and keep MMKV lazy).
export const storage = new Proxy({} as MMKV, {
  get: (_target, prop) => {
    const instance = getStorageInstance();
    if (prop === 'delete' || prop === 'remove') {
      return (key: string) => {
        const removeFn = (instance as any).remove ?? (instance as any).delete;
        if (typeof removeFn !== 'function') {
          throw new TypeError('MMKV remove/delete method is unavailable');
        }
        return removeFn.call(instance, key);
      };
    }
    const value = instance[prop as keyof MMKV];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
}) as MMKV;
