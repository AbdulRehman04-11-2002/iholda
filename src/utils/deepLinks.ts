const DEFAULT_DEEP_LINK_BASE_URL = 'https://iholdapp-2811f.web.app';
const DEFAULT_SCHEME = 'iholda';
const DEFAULT_SCHEME_ROUTE = 'open';

export const deepLinkConfig = {
  baseUrl: DEFAULT_DEEP_LINK_BASE_URL,
  scheme: DEFAULT_SCHEME,
};

export function createPostAppLink(postId: string, baseUrl: string = deepLinkConfig.baseUrl) {
  return `${baseUrl}/?postId=${encodeURIComponent(postId)}`;
}

export function createPostSchemeLink(postId: string, scheme: string = deepLinkConfig.scheme) {
  return `${scheme}://${DEFAULT_SCHEME_ROUTE}?postId=${encodeURIComponent(postId)}`;
}

export function createUserProfileAppLink(userId: string, baseUrl: string = deepLinkConfig.baseUrl) {
  return `${baseUrl}/?userId=${encodeURIComponent(userId)}`;
}

export function createUserProfileSchemeLink(
  userId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return `${scheme}://${DEFAULT_SCHEME_ROUTE}?userId=${encodeURIComponent(userId)}`;
}

export function createRestaurantAppLink(
  shopId: string,
  baseUrl: string = deepLinkConfig.baseUrl
) {
  return `${baseUrl}/?shopId=${encodeURIComponent(shopId)}`;
}

export function createRestaurantSchemeLink(
  shopId: string,
  scheme: string = deepLinkConfig.scheme
) {
  return `${scheme}://${DEFAULT_SCHEME_ROUTE}?shopId=${encodeURIComponent(shopId)}`;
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
