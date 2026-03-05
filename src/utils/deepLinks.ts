import { BASE_URL, DEEP_LINK_BASE_URL, DEEP_LINK_SCHEME } from '@env';

const DEFAULT_DEEP_LINK_BASE_URL = 'https://iholda-staging.scalethemod.online';
const DEFAULT_SCHEME = 'iholda';
const DEFAULT_SCHEME_ROUTE = 'open';

type LinkParams = Record<string, string | null | undefined>;

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '');

const normalizeBaseUrl = (value: string) => {
  const trimmed = value.trim();

  try {
    const parsed = new URL(trimmed);
    const path = parsed.pathname.replace(/\/+$/, '');
    const cleanedPath = path.toLowerCase().endsWith('/api') ? path.slice(0, -4) : path;
    parsed.pathname = cleanedPath || '/';
    parsed.search = '';
    parsed.hash = '';
    return trimTrailingSlash(parsed.toString());
  } catch {
    return trimTrailingSlash(trimmed.replace(/\/api\/?$/i, ''));
  }
};

const normalizeScheme = (value: string) => value.trim().replace(/:\/\//g, '').replace(/:$/g, '');

const pickConfiguredValue = (value: unknown) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const resolvedBaseUrl = normalizeBaseUrl(
  pickConfiguredValue(DEEP_LINK_BASE_URL) ||
    pickConfiguredValue(BASE_URL) ||
    DEFAULT_DEEP_LINK_BASE_URL
);

const resolvedScheme = normalizeScheme(pickConfiguredValue(DEEP_LINK_SCHEME) || DEFAULT_SCHEME);

const normalizeParamValue = (value: string) => value.trim().replace(/^['"]+|['"]+$/g, '');

const toQueryString = (params: LinkParams) => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === 'string') {
      const normalized = normalizeParamValue(value);
      if (normalized.length > 0) {
        query.set(key, normalized);
      }
    }
  });

  const value = query.toString();
  return value ? `?${value}` : '';
};

const createUniversalLink = (params: LinkParams, baseUrl: string = resolvedBaseUrl) =>
  `${normalizeBaseUrl(baseUrl)}/${toQueryString(params)}`;

const createSchemeLink = (params: LinkParams, scheme: string = resolvedScheme) =>
  `${normalizeScheme(scheme)}://${DEFAULT_SCHEME_ROUTE}${toQueryString(params)}`;

const decodeSegment = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const parseFromPathSegments = (segments: string[]) => {
  const params: Record<string, string> = {};
  if (!segments.length) return params;

  const normalized = segments
    .filter(Boolean)
    .map(item => item.trim())
    .filter(Boolean);

  if (!normalized.length) return params;

  const startIndex = normalized[0]?.toLowerCase() === DEFAULT_SCHEME_ROUTE ? 1 : 0;
  const type = normalized[startIndex]?.toLowerCase();
  const id = normalized[startIndex + 1];
  const extra = normalized[startIndex + 2];

  const normalizedId = normalizeParamValue(id || '');
  const normalizedExtra = extra ? normalizeParamValue(extra) : '';

  if (!type || !normalizedId) return params;

  if (type === 'post' || type === 'moment') params.postId = normalizedId;
  if (type === 'user' || type === 'profile') params.userId = normalizedId;
  if (type === 'product' || type === 'item') params.productId = normalizedId;
  if (type === 'order' || type === 'purchase') params.orderId = normalizedId;
  if (type === 'restaurant' || type === 'shop' || type === 'business') params.shopId = normalizedId;
  if (
    type === 'join2save' ||
    type === 'join-to-save' ||
    type === 'group' ||
    type === 'cobuyers'
  ) {
    params.groupId = normalizedId;
  }
  if (type === 'live' || type === 'stream') {
    params.channelName = normalizedId;
    if (normalizedExtra && !params.streamType) params.streamType = normalizedExtra;
  }

  return params;
};

const parseFallbackQuery = (url: string): Record<string, string> => {
  const queryString = String(url).split('?')[1];
  if (!queryString) return {};

  const stripped = queryString.split('#')[0];
  if (!stripped) return {};

  return stripped.split('&').reduce<Record<string, string>>((acc, entry) => {
    const [rawKey, rawValue] = String(entry).split('=');
    if (!rawKey) return acc;
    const decodedKey = decodeSegment(rawKey);
    const decodedValue = normalizeParamValue(decodeSegment(rawValue ?? ''));
    if (!decodedValue) return acc;
    acc[decodedKey] = decodedValue;
    return acc;
  }, {});
};

export const deepLinkConfig = {
  baseUrl: resolvedBaseUrl,
  scheme: resolvedScheme,
  route: DEFAULT_SCHEME_ROUTE,
};

export function parseDeepLinkParams(url: string): Record<string, string> {
  if (!url) return {};

  try {
    const parsed = new URL(url);
    const params: Record<string, string> = {};

    const pathSegments = parsed.pathname
      .split('/')
      .filter(Boolean)
      .map(segment => decodeSegment(segment));

    const protocol = parsed.protocol.replace(':', '').toLowerCase();
    const isCustomScheme = protocol !== 'http' && protocol !== 'https';
    const hostSegment = decodeSegment(parsed.host);
    const segments = isCustomScheme
      ? [hostSegment, ...pathSegments].filter(Boolean)
      : pathSegments;

    Object.assign(params, parseFromPathSegments(segments));

    parsed.searchParams.forEach((value, key) => {
      const normalizedValue = normalizeParamValue(value);
      if (normalizedValue) params[key] = normalizedValue;
    });

    return params;
  } catch {
    return parseFallbackQuery(url);
  }
}

export function createPostAppLink(postId: string, baseUrl: string = deepLinkConfig.baseUrl) {
  return createUniversalLink({ postId }, baseUrl);
}

export function createPostSchemeLink(postId: string, scheme: string = deepLinkConfig.scheme) {
  return createSchemeLink({ postId }, scheme);
}

export function createUserProfileAppLink(userId: string, baseUrl: string = deepLinkConfig.baseUrl) {
  return createUniversalLink({ userId }, baseUrl);
}

export function createUserProfileSchemeLink(
  userId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ userId }, scheme);
}

export function createProductAppLink(
  productId: string,
  baseUrl: string = deepLinkConfig.baseUrl
) {
  return createUniversalLink({ productId }, baseUrl);
}

export function createProductSchemeLink(
  productId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ productId }, scheme);
}

export function createOrderAppLink(orderId: string, baseUrl: string = deepLinkConfig.baseUrl) {
  return createUniversalLink({ orderId }, baseUrl);
}

export function createOrderSchemeLink(
  orderId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ orderId }, scheme);
}

export function createRestaurantAppLink(
  shopId: string,
  baseUrl: string = deepLinkConfig.baseUrl
) {
  return createUniversalLink({ shopId }, baseUrl);
}

export function createRestaurantSchemeLink(
  shopId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ shopId }, scheme);
}

export function createLiveAppLink(
  channelName: string,
  streamType: 'sell' | 'casual' = 'casual',
  baseUrl: string = deepLinkConfig.baseUrl
) {
  return createUniversalLink({ channelName, streamType }, baseUrl);
}

export function createLiveSchemeLink(
  channelName: string,
  streamType: 'sell' | 'casual' = 'casual',
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ channelName, streamType }, scheme);
}

export function createJoin2SaveAppLink(
  groupId: string,
  baseUrl: string = deepLinkConfig.baseUrl
) {
  return createUniversalLink({ groupId }, baseUrl);
}

export function createJoin2SaveSchemeLink(
  groupId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return createSchemeLink({ groupId }, scheme);
}

export function createPostShareMessage({
  postId,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  postId: string;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createPostAppLink(postId, baseUrl);
  const schemeLink = createPostSchemeLink(postId, scheme);

  return `Check out this post on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createRestaurantShareMessage({
  shopId,
  restaurantName,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  shopId: string;
  restaurantName?: string;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createRestaurantAppLink(shopId, baseUrl);
  const schemeLink = createRestaurantSchemeLink(shopId, scheme);
  const display = restaurantName ? restaurantName : 'this restaurant';

  return `Check out ${display} on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createUserProfileShareMessage({
  userId,
  username,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  userId: string;
  username?: string;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createUserProfileAppLink(userId, baseUrl);
  const schemeLink = createUserProfileSchemeLink(userId, scheme);
  const display = username ? `@${username}` : 'this user';

  return `Check out ${display} on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createProductShareMessage({
  productId,
  productName,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  productId: string;
  productName?: string;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createProductAppLink(productId, baseUrl);
  const schemeLink = createProductSchemeLink(productId, scheme);
  const display = productName ? productName : 'this product';

  return `Check out ${display} on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createOrderShareMessage({
  orderId,
  orderNumber,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  orderId: string;
  orderNumber?: string | number;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createOrderAppLink(orderId, baseUrl);
  const schemeLink = createOrderSchemeLink(orderId, scheme);
  const display = orderNumber != null ? `order #${orderNumber}` : 'this order';

  return `View ${display} on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createLiveShareMessage({
  channelName,
  streamType = 'casual',
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  channelName: string;
  streamType?: 'sell' | 'casual';
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createLiveAppLink(channelName, streamType, baseUrl);
  const schemeLink = createLiveSchemeLink(channelName, streamType, scheme);

  return `Join this live on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}

export function createJoin2SaveShareMessage({
  groupId,
  productName,
  baseUrl = deepLinkConfig.baseUrl,
  scheme = deepLinkConfig.scheme,
}: {
  groupId: string;
  productName?: string;
  baseUrl?: string;
  scheme?: string;
}) {
  const appLink = createJoin2SaveAppLink(groupId, baseUrl);
  const schemeLink = createJoin2SaveSchemeLink(groupId, scheme);
  const display = productName ? productName : 'this product';

  return `Join my Join2Save group for ${display} on iHolda:\n${appLink}\n\nIf the link doesn’t open the app, try:\n${schemeLink}`;
}
