import { BASE_URL } from '@env';

const DEFAULT_BASE = 'https://ihold.yameenyousuf.com';

const ensureTrailingSlash = (value: string) => (value.endsWith('/') ? value : `${value}/`);

const ensureApiPath = (value: string) => {
  const normalized = ensureTrailingSlash(value);
  if (normalized.includes('/api/')) return normalized;
  return ensureTrailingSlash(normalized.replace(/\/$/, '')) + 'api/';
};

export const API_BASE_URL = ensureApiPath(BASE_URL || DEFAULT_BASE);

