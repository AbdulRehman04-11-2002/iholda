export const DEFAULT_SHOP_SETTINGS = {
  deliveryLocation: 'Cameroon',
  currency: 'CFA',
  paymentRequest: 'Anyone',
} as const;

export const SHOP_CURRENCY_OPTIONS = [
  { code: 'USD', label: 'US Dollar (USD)' },
  { code: 'GBP', label: 'Pound Sterling (GBP)' },
  { code: 'EUR', label: 'Euros (EUR)' },
  { code: 'GHS', label: 'Ghana Cedis (Ghs)' },
  { code: 'CFA', label: 'Franc (cfa)' },
  { code: 'NGN', label: 'Naira (N)' },
] as const;

export const PAYMENT_REQUEST_OPTIONS = ['Anyone', 'My followers', 'People I follow'] as const;

export const FEATURED_COUNTRIES = [
  'United States',
  'United Kingdom',
  'Cameroon',
  'Ghana',
  'Nigeria',
] as const;

export type ShopSettingsPayload = {
  deliveryLocation: string;
  currency: string;
  paymentRequest: string;
};
