import { MMKV } from 'react-native-mmkv';

let storageInstance: MMKV | null = null;

type StorageCompat = MMKV & {
  remove: (key: string) => void;
  delete: (key: string) => void;
};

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
export const storage = new Proxy({} as StorageCompat, {
  get: (_target, prop) => {
    const instance = getStorageInstance() as MMKV & {
      remove?: (key: string) => void;
      delete?: (key: string) => void;
    };
    if (prop === 'delete' || prop === 'remove') {
      return (key: string) => {
        const removeFn = instance.remove ?? instance.delete;
        if (typeof removeFn !== 'function') {
          throw new TypeError('MMKV remove/delete method is unavailable');
        }
        return removeFn.call(instance, key);
      };
    }
    const value = instance[prop as keyof MMKV];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
}) as StorageCompat;
