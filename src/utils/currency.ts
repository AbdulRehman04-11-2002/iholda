const CFA_ALIAS = 'CFA';
const CFA_ISO = 'XOF';

export const normalizeCurrencyCode = (code?: string | null): string => {
  const normalized = String(code || 'USD').trim().toUpperCase();
  if (!normalized) return 'USD';
  if (normalized === CFA_ALIAS) return CFA_ISO;
  return normalized;
};

export const convertUsdAmount = (amountUsd: number, rate?: number | null): number => {
  if (typeof amountUsd !== 'number' || !Number.isFinite(amountUsd)) {
    return 0;
  }

  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return amountUsd;
  }

  return amountUsd * rate;
};

export const formatCurrencyAmount = (amount: number, currency: string): string => {
  const safeAmount = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  const code = normalizeCurrencyCode(currency);

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toFixed(2)}`;
  }
};

export const shouldConvertFromUsd = (sourceCurrency?: string | null): boolean => {
  const normalized = normalizeCurrencyCode(sourceCurrency || 'USD');
  return normalized === 'USD';
};
