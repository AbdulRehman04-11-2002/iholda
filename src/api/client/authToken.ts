import { storage } from '../../storage/storage';

export type StoredTokens = { accessToken: string; refreshToken: string };

const TOKENS_KEY = 'tokensAndQueryId';

export const getStoredTokens = (): StoredTokens | null => {
  const raw = storage.getString(TOKENS_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredTokens> | null;
    if (!parsed?.accessToken) return null;
    return { accessToken: parsed.accessToken, refreshToken: parsed.refreshToken || '' };
  } catch {
    return null;
  }
};

export const getAccessToken = (): string | null => getStoredTokens()?.accessToken || null;

export const setStoredTokens = (tokens: StoredTokens): void => {
  storage.set(TOKENS_KEY, JSON.stringify(tokens));
};

export const clearStoredTokens = (): void => {
  (storage as any).delete?.(TOKENS_KEY);
};

