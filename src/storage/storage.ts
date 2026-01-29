import { createMMKV, MMKV } from 'react-native-mmkv';

let storageInstance: MMKV | null = null;

const getStorageInstance = (): MMKV => {
  if (!storageInstance) {
    storageInstance = createMMKV();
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
    if (prop === 'delete') {
      return (key: string) => (instance as any).delete(key);
    }
    const value = instance[prop as keyof MMKV];
    return typeof value === 'function' ? value.bind(instance) : value;
  },
}) as MMKV;

