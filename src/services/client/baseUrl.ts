import { BASE_URL } from '@env';
const DEFAULT_BASE = 'https://iholda-prod.scalethemod.online'; //dev
// const DEFAULT_BASE = 'https://iholda-staging.scalethemod.online'; //staging
// const DEFAULT_BASE = 'https://ihold.yameenyousuf.com'; //dev
const ensureTrailingSlash = (value: string) => (value.endsWith('/') ? value : `${value}/`);
const stripApiSuffix = (value: string) => value.replace(/\/api\/?$/i, '');
const ensureApiPath = (value: string) => {
  const normalized = ensureTrailingSlash(value);
  if (normalized.includes('/api/')) return normalized;
  return ensureTrailingSlash(normalized.replace(/\/$/, '')) + 'api/';
};

export const APP_BASE_URL = stripApiSuffix(DEFAULT_BASE);
export const API_BASE_URL = ensureApiPath(APP_BASE_URL);
